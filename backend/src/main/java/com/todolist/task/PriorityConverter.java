package com.todolist.task;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

/**
 * Stores the priority as its numeric level so that the database sorts it by importance
 * (stored as text it would sort alphabetically: HIGH, LOW, MEDIUM).
 */
@Converter(autoApply = true)
public class PriorityConverter implements AttributeConverter<Priority, Integer> {

    @Override
    public Integer convertToDatabaseColumn(Priority priority) {
        return priority == null ? null : priority.getLevel();
    }

    @Override
    public Priority convertToEntityAttribute(Integer level) {
        return level == null ? null : Priority.fromLevel(level);
    }
}
