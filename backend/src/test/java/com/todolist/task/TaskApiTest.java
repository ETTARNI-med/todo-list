package com.todolist.task;

import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.endsWith;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.LocalDate;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

/** Exercises the API through the full stack, from HTTP down to an in-memory database. */
@SpringBootTest(properties = "spring.datasource.url=jdbc:h2:mem:test;DB_CLOSE_DELAY=-1")
@AutoConfigureMockMvc
class TaskApiTest {

    @Autowired
    private MockMvc mvc;

    @Autowired
    private TaskRepository repository;

    @BeforeEach
    void cleanDatabase() {
        repository.deleteAll();
    }

    private Task save(String title, Priority priority, String dueDate, boolean completed) {
        return repository.save(new Task(title, null, priority,
                dueDate == null ? null : LocalDate.parse(dueDate), completed));
    }

    @Test
    void createsATask() throws Exception {
        mvc.perform(post("/api/tasks").contentType(MediaType.APPLICATION_JSON).content("""
                        {"title": "  Payer le loyer ", "description": " ", "priority": "HIGH", "dueDate": "2030-01-05"}
                        """))
                .andExpect(status().isCreated())
                .andExpect(header().exists("Location"))
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.title").value("Payer le loyer"))
                .andExpect(jsonPath("$.description").isEmpty())
                .andExpect(jsonPath("$.priority").value("HIGH"))
                .andExpect(jsonPath("$.dueDate").value("2030-01-05"))
                .andExpect(jsonPath("$.completed").value(false))
                .andExpect(jsonPath("$.createdAt").isString());
    }

    @Test
    void reportsInvalidFields() throws Exception {
        mvc.perform(post("/api/tasks").contentType(MediaType.APPLICATION_JSON).content("""
                        {"title": "   "}
                        """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.title").value("Le titre est obligatoire"))
                .andExpect(jsonPath("$.errors.priority").value("La priorité est obligatoire"));
    }

    @Test
    void rejectsAnUnknownPriority() throws Exception {
        mvc.perform(post("/api/tasks").contentType(MediaType.APPLICATION_JSON).content("""
                        {"title": "Test", "priority": "URGENT"}
                        """))
                .andExpect(status().isBadRequest());
    }

    @Test
    void updatesATask() throws Exception {
        Long id = save("Ancien", Priority.LOW, "2030-01-01", false).getId();

        mvc.perform(put("/api/tasks/{id}", id).contentType(MediaType.APPLICATION_JSON).content("""
                        {"title": "Nouveau", "priority": "MEDIUM", "completed": true}
                        """))
                .andExpect(status().isOk());

        mvc.perform(get("/api/tasks/{id}", id))
                .andExpect(jsonPath("$.title").value("Nouveau"))
                .andExpect(jsonPath("$.priority").value("MEDIUM"))
                .andExpect(jsonPath("$.dueDate").isEmpty())
                .andExpect(jsonPath("$.completed").value(true));
    }

    @Test
    void deletesATask() throws Exception {
        Long id = save("À supprimer", Priority.LOW, null, false).getId();

        mvc.perform(delete("/api/tasks/{id}", id)).andExpect(status().isNoContent());
        mvc.perform(get("/api/tasks/{id}", id)).andExpect(status().isNotFound());
    }

    @Test
    void returnsNotFoundForMissingTasks() throws Exception {
        mvc.perform(delete("/api/tasks/999999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.detail").value(endsWith("999999")));
    }

    @ParameterizedTest
    @CsvSource({
            "priority, desc, high, medium, low-soon, low-undated",
            "priority, asc, low-soon, low-undated, medium, high",
            "dueDate, asc, low-soon, medium, high, low-undated",
            "dueDate, desc, high, medium, low-soon, low-undated"
    })
    void sortsTasks(String sort, String direction, String first, String second, String third, String fourth)
            throws Exception {
        save("low-undated", Priority.LOW, null, false);
        save("medium", Priority.MEDIUM, "2030-02-01", false);
        save("high", Priority.HIGH, "2030-03-01", false);
        save("low-soon", Priority.LOW, "2030-01-01", false);

        mvc.perform(get("/api/tasks").param("sort", sort).param("direction", direction))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].title", contains(first, second, third, fourth)));
    }

    @Test
    void filtersByCompletion() throws Exception {
        save("done", Priority.LOW, null, true);
        save("todo", Priority.LOW, null, false);

        mvc.perform(get("/api/tasks").param("completed", "false"))
                .andExpect(jsonPath("$[*].title", contains("todo")));
    }

    @ParameterizedTest
    @ValueSource(strings = {"sort=color", "direction=sideways", "completed=maybe"})
    void rejectsInvalidQueryParameters(String query) throws Exception {
        mvc.perform(get("/api/tasks?" + query)).andExpect(status().isBadRequest());
    }
}
