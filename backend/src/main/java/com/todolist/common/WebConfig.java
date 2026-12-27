package com.todolist.common;

import com.todolist.task.TaskSort;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.domain.Sort.Direction;
import org.springframework.format.FormatterRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/** Accepts API-style query values ({@code sort=dueDate&direction=asc}) for enum parameters. */
@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addFormatters(FormatterRegistry registry) {
        registry.addConverter(String.class, TaskSort.class, TaskSort::fromParam);
        registry.addConverter(String.class, Direction.class, Direction::fromString);
    }
}
