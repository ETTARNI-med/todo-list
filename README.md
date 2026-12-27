# To-Do List

Application de gestion des tâches : ajout, modification, suppression, tri par priorité ou date d'échéance,
et suivi des tâches terminées.

- **Back-end** : Java 21, Spring Boot 4.1, Spring Data JPA, Flyway, H2 ou PostgreSQL
- **Front-end** : React 19, TypeScript, Vite

## Démarrage

Prérequis : JDK 21, Maven 3.9 et Node.js 22 ou plus récents.

```bash
# Terminal 1 : API sur http://localhost:8080
cd backend
mvn spring-boot:run

# Terminal 2 : interface sur http://localhost:5173
cd frontend
npm install
npm run dev
```

Par défaut, les données sont enregistrées dans un fichier H2 (`backend/data/`), sans rien installer.

### Avec PostgreSQL

```bash
docker compose up -d
cd backend
mvn spring-boot:run -Dspring-boot.run.profiles=postgres
```

Pour une autre base, définir `DB_URL`, `DB_USERNAME` et `DB_PASSWORD`.

## API

Documentation interactive : http://localhost:8080/swagger-ui.html

| Méthode | URL | Rôle |
|---|---|---|
| GET | `/api/tasks` | Lister les tâches |
| GET | `/api/tasks/{id}` | Lire une tâche |
| POST | `/api/tasks` | Créer une tâche |
| PUT | `/api/tasks/{id}` | Remplacer une tâche |
| DELETE | `/api/tasks/{id}` | Supprimer une tâche |

Paramètres de la liste :

- `sort` : `dueDate` (défaut), `priority` ou `createdAt`
- `direction` : `asc` (défaut) ou `desc`
- `completed` : `true` ou `false` ; toutes les tâches si absent

```json
{
  "title": "Préparer la soutenance",
  "description": "Slides et démonstration",
  "priority": "HIGH",
  "dueDate": "2027-01-15",
  "completed": false
}
```

`title` et `priority` (`LOW`, `MEDIUM`, `HIGH`) sont obligatoires. Les erreurs suivent la RFC 9457
(`application/problem+json`) ; les erreurs de validation ajoutent un objet `errors` par champ.

## Tests

```bash
cd backend && mvn verify
cd frontend && npm test
```
