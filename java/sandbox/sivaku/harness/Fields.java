package sivaku.harness;

import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

/**
 * A reflection check for questions that say where data may live, such as
 * "keep the numbers only on the two stacks": the student's class (and any
 * superclass of theirs) declares no instance fields except the given ones.
 * Static constants and fields the compiler adds are allowed.
 */
public final class Fields {

    private Fields() {
    }

    /** Fails unless every instance field of {@code type} is one of {@code allowed}. */
    public static void only(Class<?> type, String... allowed) {
        List<String> allowedNames = Arrays.asList(allowed);
        List<String> extra = new ArrayList<>();
        for (Class<?> c = type; c != null && c != Object.class; c = c.getSuperclass()) {
            for (Field field : c.getDeclaredFields()) {
                if (field.isSynthetic() || Modifier.isStatic(field.getModifiers())) {
                    continue;
                }
                if (!allowedNames.contains(field.getName())) {
                    extra.add(field.getType().getSimpleName() + " " + field.getName());
                }
            }
        }
        if (!extra.isEmpty()) {
            throw new AssertionError(type.getSimpleName() + " may have only the fields " + allowedNames
                    + " ==> expected: <no other fields> but was: <" + String.join(", ", extra) + ">");
        }
    }
}
