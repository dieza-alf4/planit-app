'use strict';

var assert = require('assert');
var Priority = require('../js/priority.js');
var Scheduler = require('../js/scheduler.js');
var Store = require('../js/store.js');
var Charts = require('../js/charts.js');

var fixedNow = new Date(2026, 11, 13); // 2026-12-13

// 1. Test urgency factors for all 5 ranges
assert.strictEqual(Priority.getUrgencyFactor(-2), 3.0, 'Past deadline should have factor 3.0');
assert.strictEqual(Priority.getUrgencyFactor(0), 3.0, '0 days should have factor 3.0');
assert.strictEqual(Priority.getUrgencyFactor(1), 3.0, '1 day should have factor 3.0');
assert.strictEqual(Priority.getUrgencyFactor(2), 2.5, '2 days should have factor 2.5');
assert.strictEqual(Priority.getUrgencyFactor(3), 2.5, '3 days should have factor 2.5');
assert.strictEqual(Priority.getUrgencyFactor(4), 2.0, '4 days should have factor 2.0');
assert.strictEqual(Priority.getUrgencyFactor(7), 2.0, '7 days should have factor 2.0');
assert.strictEqual(Priority.getUrgencyFactor(8), 1.5, '8 days should have factor 1.5');
assert.strictEqual(Priority.getUrgencyFactor(14), 1.5, '14 days should have factor 1.5');
assert.strictEqual(Priority.getUrgencyFactor(15), 1.0, '>14 days should have factor 1.0');

// 2. Test exact sample F1 calculations
var p1 = Priority.calculatePriority({ weight: 20, difficulty: 2, daysRemaining: 2 });
assert.strictEqual(p1.score, 60);
assert.strictEqual(p1.category.label, 'Kritis');
assert.strictEqual(p1.reasons.length, 4);

var p2 = Priority.calculatePriority({ weight: 30, difficulty: 3, daysRemaining: 10 });
assert.strictEqual(p2.score, 60);
assert.strictEqual(p2.category.label, 'Kritis');

var p3 = Priority.calculatePriority({ weight: 15, difficulty: 2, daysRemaining: 6 });
assert.strictEqual(p3.score, 40);
assert.strictEqual(p3.category.label, 'Penting');

var p4 = Priority.calculatePriority({ weight: 5, difficulty: 1, daysRemaining: 5 });
assert.strictEqual(p4.score, 15);
assert.strictEqual(p4.category.label, 'Aman');

// Category boundary check
assert.strictEqual(Priority.getPriorityCategory(59.9).label, 'Penting');
assert.strictEqual(Priority.getPriorityCategory(60).label, 'Kritis');
assert.strictEqual(Priority.getPriorityCategory(30).label, 'Penting');
assert.strictEqual(Priority.getPriorityCategory(29.9).label, 'Aman');

// 3. Test seed state stats & F2 scheduler
var seed = Store.createSeedState(fixedNow);
var stats = Store.computeProgressStats(seed, fixedNow);

assert.strictEqual(stats.totalTasks, 8, 'Seed should have 8 total tasks');
assert.strictEqual(stats.completedCount, 3, 'Seed should have 3 completed tasks');
assert.strictEqual(stats.ongoingCount, 4, 'Seed should have 4 ongoing tasks');
assert.strictEqual(stats.overdueCount, 1, 'Seed should have 1 overdue task');
assert.strictEqual(stats.completionPct, 38, 'Completion should be 38%');
assert.strictEqual(stats.criticalCount, 2, 'Should have 2 Kritis active tasks');
assert.strictEqual(stats.atRiskCount, 2, 'Should have 2 Berisiko terlambat tasks');
assert.strictEqual(stats.schedule.totalScheduledHours, 14, 'Should schedule 14 jam across free slots');
assert.strictEqual(stats.schedule.isOverloaded, true, '22h upcoming tasks vs 14h free should trigger overload');
assert.strictEqual(stats.schedule.overloadSummary.primaryMissingHours, 3, 'UTS Dasar-Dasar Jaringan should be short by 3 jam');
assert.ok(stats.schedule.overloadSummary.message.indexOf('kurang 3 jam') !== -1, 'Overload message should mention kurang 3 jam');

// Verify highest priority task got allocated first (Senin 16-18 & 19-21)
assert.strictEqual(stats.schedule.grid.sen['16-18'].sessions[0].title, 'Laporan Praktikum Struktur Data');
assert.strictEqual(stats.schedule.dayUsedHours.sen <= 4, true, 'Daily limit of 4 hours must be respected');

// 4. Test non-overloaded schedule when enough free hours exist (22h needed -> 24h capacity)
var plentyAvail = {
  maxHoursPerDay: 4,
  slots: Scheduler.DEFAULT_TIME_SLOTS,
  freeMap: {
    'sen_16-18': true, 'sen_19-21': true,
    'sel_16-18': true, 'sel_19-21': true,
    'rab_16-18': true, 'rab_19-21': true,
    'kam_16-18': true, 'kam_19-21': true,
    'jum_16-18': true, 'jum_19-21': true,
    'sab_16-18': true, 'sab_19-21': true
  }
};
var sufficientSchedule = Scheduler.generateWeeklySchedule(seed.tasks, plentyAvail, fixedNow);
assert.strictEqual(sufficientSchedule.isOverloaded, false, '24h capacity should fit 22h upcoming tasks without overload');
assert.strictEqual(sufficientSchedule.totalScheduledHours, 22);

// 5. Test reminder H-3 & H-1 toggles
var remBothOn = Store.getActiveReminders(seed.tasks, { h3: true, h1: true }, fixedNow);
assert.strictEqual(remBothOn.length, 2, 'Should show H-2 urgent & H-3 scheduled reminders');
assert.strictEqual(remBothOn[0].tag, 'H-2');
assert.strictEqual(remBothOn[1].tag, 'H-3');

var remH3Off = Store.getActiveReminders(seed.tasks, { h3: false, h1: true }, fixedNow);
assert.strictEqual(remH3Off.length, 0, 'With H-3 off, tasks >= 2 days should not trigger H-1');

// 6. Test SVG chart output
var barContainer = { innerHTML: '' };
Charts.renderWeeklyBarChart(barContainer, stats.weeklyCompleted);
assert.ok(barContainer.innerHTML.indexOf('<svg') !== -1, 'Bar chart should render SVG');
assert.ok(barContainer.innerHTML.indexOf('Pekan 1') !== -1 && barContainer.innerHTML.indexOf('Pekan 4') !== -1);

var doughnutContainer = { innerHTML: '' };
Charts.renderStatusDoughnutChart(doughnutContainer, stats);
assert.ok(doughnutContainer.innerHTML.indexOf('<svg') !== -1, 'Doughnut chart should render SVG');
assert.ok(doughnutContainer.innerHTML.indexOf('Total tugas') !== -1);
assert.ok(doughnutContainer.innerHTML.indexOf('>8<') !== -1, 'Doughnut center should display 8 total tasks');

console.log('ALL PLANIT LOGIC TESTS PASSED');
