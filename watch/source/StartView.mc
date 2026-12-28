import Toybox.Graphics;
import Toybox.Lang;
import Toybox.System;
import Toybox.WatchUi;

class StartView extends WatchUi.View {
    function initialize() {
        View.initialize();
    }

    function onUpdate(dc as Graphics.Dc) as Void {
        var h = dc.getHeight();
        var exercises = PushDay.build();
        var workout = new Workout(exercises, 0);
        Draw.clear(dc);
        Draw.text(dc, h * 36 / 100, PushDay.NAME, Graphics.COLOR_WHITE, 0);
        Draw.text(dc, h * 50 / 100, exercises.size() + " exercises, " + workout.mainSetsTotal() + " sets", Draw.MUTED, 2);
        Draw.text(dc, h * 70 / 100, "Tap to start", Draw.MISSED, 1);
    }
}

class StartDelegate extends WatchUi.BehaviorDelegate {
    function initialize() {
        BehaviorDelegate.initialize();
    }

    function onSelect() as Boolean {
        var workout = new Workout(PushDay.build(), System.getTimer());
        var view = new WorkoutView(workout);
        WatchUi.switchToView(view, new WorkoutDelegate(workout, view), WatchUi.SLIDE_LEFT);
        return true;
    }
}
