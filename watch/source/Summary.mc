import Toybox.Graphics;
import Toybox.Lang;
import Toybox.System;

// The last screen of a workout, drawn by WorkoutView once the workout is finished
module Summary {
    function draw(dc as Graphics.Dc, workout as Workout) as Void {
        var h = dc.getHeight();
        var heartRate = workout.averageHeartRate();
        Draw.clear(dc);
        Draw.text(dc, h * 18 / 100, PushDay.NAME + " done", Draw.MISSED, 1);
        Draw.text(dc, h * 34 / 100, Format.clock(workout.durationSeconds(System.getTimer())) + " min", Graphics.COLOR_WHITE, 0);
        Draw.text(dc, h * 48 / 100, workout.mainSetsDone() + " of " + workout.mainSetsTotal() + " sets", Graphics.COLOR_WHITE, 1);
        Draw.text(dc, h * 61 / 100, Format.number(workout.volume()) + " kg total", Graphics.COLOR_WHITE, 1);
        Draw.text(dc, h * 74 / 100, heartRate == null ? "No heart rate" : heartRate + " bpm average", Graphics.COLOR_WHITE, 1);
        Draw.text(dc, h * 88 / 100, "Back to exit", Draw.MUTED, 3);
    }
}
