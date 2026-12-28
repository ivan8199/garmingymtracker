import Toybox.Lang;
import Toybox.Test;

(:test)
function tapCountsDownAndClears(logger as Logger) as Boolean {
    var set = new WorkoutSet(false, 40.0, 10);
    for (var i = 0; i < 3; i++) {
        set.tap();
    }
    Test.assertEqual(set.reps as Number, 8);
    for (var i = 0; i < 8; i++) {
        set.tap();
    }
    Test.assertEqual(set.reps as Number, 0);
    set.tap();
    return set.reps == null;
}

(:test)
function restAlertsOnceEachAndKeepsCounting(logger as Logger) as Boolean {
    var rest = new RestTimer();
    rest.start(5000, 60);
    Test.assertEqual(rest.takeAlert(54000), REST_ALERT_NONE);
    Test.assertEqual(rest.takeAlert(55000), REST_ALERT_SOON);
    Test.assertEqual(rest.takeAlert(56000), REST_ALERT_NONE);
    Test.assertEqual(rest.takeAlert(65000), REST_ALERT_OVER);
    Test.assertEqual(rest.takeAlert(66000), REST_ALERT_NONE);
    return rest.elapsedSeconds(125000) == 120;
}

(:test)
function correctingRepsKeepsTheRestRunning(logger as Logger) as Boolean {
    var workout = new Workout(PushDay.build(), 0);
    workout.tapSet(0, 1000);
    workout.tapSet(0, 9000);
    Test.assertEqual(workout.rest.elapsedSeconds(11000) as Number, 10);
    // Clearing the set that started the rest stops it
    for (var i = 0; i < 10; i++) {
        workout.tapSet(0, 9000);
    }
    return workout.rest.elapsedSeconds(11000) == null;
}

(:test)
function warmupsDoNotCount(logger as Logger) as Boolean {
    var workout = new Workout(PushDay.build(), 0);
    workout.tapSet(0, 0);
    Test.assertEqual(workout.mainSetsDone(), 0);
    Test.assertEqual(workout.volume(), 0.0);
    workout.tapSet(2, 0);
    Test.assertEqual(workout.mainSetsDone(), 1);
    Test.assertEqual(workout.volume(), 400.0);
    // Dumbbells count both hands
    workout.move(1);
    workout.tapSet(1, 0);
    return workout.volume() == 760.0 && workout.mainSetsTotal() == 21;
}

(:test)
function platesAndNumbers(logger as Logger) as Boolean {
    Test.assertEqual(Format.platesPerSide(42.5), "10 + 1.25 per side");
    Test.assertEqual(Format.platesPerSide(20.0), "Empty bar");
    Test.assertEqual(Format.weight(EQUIPMENT_DUMBBELL, 18.0), "2 x 18 kg");
    Test.assertEqual(Format.number(6172.5), "6172.5");
    return Format.clock(125).equals("2:05");
}
