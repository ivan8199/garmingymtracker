import Toybox.Lang;

// The one fixed workout of the prototype. Weights are in kg.
// Dumbbell weights are per hand, bar weights include the 20 kg bar.
module PushDay {
    const NAME = "Push day";

    function build() as Array<Exercise> {
        // name, equipment, weight, warm-up weights, main sets, target reps, rest in seconds
        return [
            new Exercise("Bench press", EQUIPMENT_BAR, 40.0, [20.0, 30.0] as Array<Float>, 3, 10, 120),
            new Exercise("Incline dumbbell press", EQUIPMENT_DUMBBELL, 18.0, [10.0] as Array<Float>, 3, 10, 120),
            new Exercise("Dumbbell fly", EQUIPMENT_DUMBBELL, 12.0, [] as Array<Float>, 3, 12, 90),
            new Exercise("Overhead press", EQUIPMENT_BAR, 27.5, [20.0] as Array<Float>, 3, 8, 120),
            new Exercise("Lateral raise", EQUIPMENT_DUMBBELL, 7.0, [] as Array<Float>, 3, 15, 60),
            new Exercise("Cable pushdown", EQUIPMENT_MACHINE, 30.0, [] as Array<Float>, 3, 12, 60),
            new Exercise("Overhead extension", EQUIPMENT_MACHINE, 25.0, [] as Array<Float>, 3, 12, 60)
        ] as Array<Exercise>;
    }
}
