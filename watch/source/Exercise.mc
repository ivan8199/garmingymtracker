import Toybox.Lang;

enum Equipment {
    EQUIPMENT_BAR,
    EQUIPMENT_DUMBBELL,
    EQUIPMENT_MACHINE
}

class WorkoutSet {
    public var isWarmup as Boolean;
    public var weight as Float;
    public var targetReps as Number;
    // null until the set is done
    public var reps as Number? = null;

    function initialize(isWarmup_ as Boolean, weight_ as Float, targetReps_ as Number) {
        isWarmup = isWarmup_;
        weight = weight_;
        targetReps = targetReps_;
    }

    // First tap: done at the target. Each further tap: one rep less.
    // A tap at zero reps clears the set, as in StrongLifts.
    function tap() as Void {
        var done = reps;
        if (done == null) {
            reps = targetReps;
        } else if (done > 0) {
            reps = done - 1;
        } else {
            reps = null;
        }
    }
}

class Exercise {
    public var name as String;
    public var equipment as Equipment;
    public var restSeconds as Number;
    // Warm-up sets first, then main sets
    public var sets as Array<WorkoutSet> = [] as Array<WorkoutSet>;

    function initialize(name_ as String, equipment_ as Equipment, weight as Float,
            warmupWeights as Array<Float>, mainSets as Number, targetReps as Number,
            restSeconds_ as Number) {
        name = name_;
        equipment = equipment_;
        restSeconds = restSeconds_;
        for (var i = 0; i < warmupWeights.size(); i++) {
            sets.add(new WorkoutSet(true, warmupWeights[i], targetReps));
        }
        for (var i = 0; i < mainSets; i++) {
            sets.add(new WorkoutSet(false, weight, targetReps));
        }
    }

    // The next set to do, or the last one when all are done
    function currentSet() as WorkoutSet {
        for (var i = 0; i < sets.size(); i++) {
            if (sets[i].reps == null) {
                return sets[i];
            }
        }
        return sets[sets.size() - 1];
    }

    function isComplete() as Boolean {
        return currentSet().reps != null;
    }

    // Weight moved in main sets. Dumbbells count both hands.
    function volume() as Float {
        var total = 0.0;
        for (var i = 0; i < sets.size(); i++) {
            var reps = sets[i].reps;
            if (!sets[i].isWarmup && reps != null) {
                total += sets[i].weight * reps * (equipment == EQUIPMENT_DUMBBELL ? 2 : 1);
            }
        }
        return total;
    }
}
