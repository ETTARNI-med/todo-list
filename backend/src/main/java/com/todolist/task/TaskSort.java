package com.todolist.task;

import org.springframework.data.domain.Sort;
import org.springframework.data.domain.Sort.Direction;
import org.springframework.data.domain.Sort.Order;

/** Sort criteria exposed by the API. Tasks without a due date always come last among equals. */
public enum TaskSort {
    PRIORITY("priority"),
    DUE_DATE("dueDate"),
    CREATED_AT("createdAt");

    private static final Order SOONEST_FIRST = Order.asc("dueDate").nullsLast();
    private static final Order MOST_IMPORTANT_FIRST = Order.desc("priority");
    private static final Order BY_ID = Order.asc("id");

    private final String param;

    TaskSort(String param) {
        this.param = param;
    }

    public static TaskSort fromParam(String param) {
        for (TaskSort sort : values()) {
            if (sort.param.equalsIgnoreCase(param)) {
                return sort;
            }
        }
        throw new IllegalArgumentException("Unknown sort: " + param);
    }

    Sort toSort(Direction direction) {
        return switch (this) {
            case PRIORITY -> Sort.by(new Order(direction, "priority"), SOONEST_FIRST, BY_ID);
            case DUE_DATE -> Sort.by(new Order(direction, "dueDate").nullsLast(), MOST_IMPORTANT_FIRST, BY_ID);
            case CREATED_AT -> Sort.by(new Order(direction, "createdAt"), new Order(direction, "id"));
        };
    }
}
