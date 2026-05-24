# Moiinotes Application Startup and End-to-End Flow

This document explains how the Moiinotes Spring Boot application starts, which important classes and Spring beans are created during runtime, and how requests flow through the system from HTTP API to PostgreSQL database and back.

## 1. Application Overview

Moiinotes is a Java 17 Spring Boot backend application.

Main technologies used:

- Spring Boot Web MVC for REST APIs.
- Spring Security for authentication and request protection.
- JWT tokens for stateless login.
- Spring Data JPA and Hibernate for database access.
- PostgreSQL as the database.
- Jakarta Bean Validation for request validation.

The application package root is:

```text
com.moiinote.moiinotes
```

Because the main class is inside this package, Spring scans this package and all child packages:

```text
com.moiinote.moiinotes.controller
com.moiinote.moiinotes.services
com.moiinote.moiinotes.repository
com.moiinote.moiinotes.model
com.moiinote.moiinotes.config
com.moiinote.moiinotes.security
com.moiinote.moiinotes.dto
```

## 2. How The Application Is Started

The application starts from:

```text
src/main/java/com/moiinote/moiinotes/MoiinotesApplication.java
```

Main startup code:

```java
@SpringBootApplication
public class MoiinotesApplication {

    public static void main(String[] args) {
        SpringApplication.run(MoiinotesApplication.class, args);
    }
}
```

To start the application from the project root:

```bash
./mvnw spring-boot:run
```

Or on Windows:

```bash
mvnw.cmd spring-boot:run
```

What happens during startup:

1. The JVM calls `main`.
2. `SpringApplication.run(...)` starts the Spring Boot runtime.
3. Spring Boot creates an application context.
4. Auto-configuration runs based on the dependencies in `pom.xml`.
5. Component scanning finds controllers, services, repositories, security filters, and configuration classes.
6. Spring creates beans and injects dependencies through constructors.
7. Embedded Tomcat starts and listens for HTTP requests.
8. JPA connects to PostgreSQL using `application.properties`.
9. The app is ready to accept API calls.

## 3. Runtime Configuration

Configuration file:

```text
src/main/resources/application.properties
```

Current configuration:

```properties
spring.application.name=moiinotes
spring.datasource.url=jdbc:postgresql://localhost:5432/postgres
spring.datasource.username=postgres
spring.datasource.password=postgres

spring.jpa.hibernate.ddl-auto=none
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true
```

Meaning:

- Application name is `moiinotes`.
- Database is PostgreSQL running locally on port `5432`.
- Database name is `postgres`.
- Hibernate will not create or update tables automatically because `ddl-auto=none`.
- SQL queries will be printed in the console.

Because `ddl-auto=none`, the required tables must already exist in PostgreSQL before running the app.

## 4. Important Classes Created During Startup

Spring creates runtime objects called beans. These are the main classes created and managed by Spring.

### 4.1 Main Application Class

Class:

```text
MoiinotesApplication
```

Purpose:

- Starts the Spring Boot application.
- Enables component scanning, auto-configuration, and Spring Boot configuration through `@SpringBootApplication`.

### 4.2 Configuration Class

Class:

```text
SecurityConfig
```

Package:

```text
com.moiinote.moiinotes.config
```

Purpose:

- Enables web security.
- Creates security-related beans.
- Configures JWT filter.
- Configures CORS.
- Configures stateless sessions.
- Defines which routes are public and which routes need authentication.

Beans created by this class:

```text
PasswordEncoder
AuthenticationManager
SecurityFilterChain
CorsConfigurationSource
```

### 4.3 Security Filter

Class:

```text
JwtAuthenticationFilter
```

Package:

```text
com.moiinote.moiinotes.security
```

Purpose:

- Runs once for every HTTP request.
- Reads the `Authorization` header.
- Validates JWT bearer tokens.
- Extracts username from the token.
- Sets authentication into Spring Security's `SecurityContextHolder`.
- Blocks unauthenticated requests when needed.

It is added before Spring Security's `UsernamePasswordAuthenticationFilter`.

### 4.4 Exception Handler

Class:

```text
GlobalExceptionHandler
```

Package:

```text
com.moiinote.moiinotes.security
```

Purpose:

- Converts exceptions into JSON API responses.
- Handles not-found errors.
- Handles validation errors.
- Handles access-denied errors.
- Handles general exceptions.

### 4.5 Controllers

Controllers receive HTTP requests.

Created controller classes:

```text
UsersController
MoiNoteController
InterviewConsoleController
```

#### UsersController

Base path:

```text
/api/auth
```

Endpoints:

```text
POST /api/auth/register
POST /api/auth/login
```

Purpose:

- Registers users.
- Authenticates users.
- Creates JWT token after successful login.

#### MoiNoteController

Base path:

```text
/moinote
```

Endpoints:

```text
POST   /moinote
GET    /moinote
GET    /moinote/{id}
PUT    /moinote/{id}
DELETE /moinote/{id}
```

Purpose:

- Creates moinote records.
- Reads all records.
- Reads a single record by ID.
- Updates a record.
- Deletes a record.

#### InterviewConsoleController

Endpoints:

```text
GET /
GET /interviewconsole
```

Purpose:

- Simple test endpoints returning plain text.

### 4.6 Services

Services contain business logic.

Created service classes:

```text
UsersService
MoiinoteService
```

#### UsersService

Implements:

```text
UserDetailsService
```

Purpose:

- Loads user details by username.
- Used by Spring Security during login authentication.

Main method:

```java
loadUserByUsername(String username)
```

Flow:

```text
username -> UsersRepository.findByUsername(username) -> Users entity
```

#### MoiinoteService

Purpose:

- Handles create, read, update, and delete logic for moinote records.
- Converts `Moinote` entity objects into `MoinoteResponseDTO`.
- Uses transactions through `@Transactional`.

Main methods:

```text
create(MoinoteRequestDTO request)
getAll()
getById(Long id)
update(Long id, MoinoteRequestDTO request)
delete(Long id)
```

### 4.7 Repositories

Repositories are Spring Data JPA interfaces. Spring creates implementation classes automatically at runtime.

Created repository proxies:

```text
UsersRepository
MoiNoteRepository
```

#### UsersRepository

Extends:

```java
JpaRepository<Users, Long>
```

Custom method:

```java
Optional<Users> findByUsername(String username)
```

Spring Data JPA automatically creates the SQL query for `findByUsername`.

#### MoiNoteRepository

Extends:

```java
JpaRepository<Moinote, Long>
```

Provides built-in methods:

```text
save
findAll
findById
delete
existsById
count
```

### 4.8 Entity Classes

Entities are mapped to database tables.

Created entity classes:

```text
Users
Moinote
```

#### Users Entity

Table:

```text
users
```

Fields:

```text
id
username
password
```

Important detail:

- `Users` implements `UserDetails`, so Spring Security can use it directly for authentication.
- Password is stored as a BCrypt hash during registration.

#### Moinote Entity

Table:

```text
moinote
```

Fields:

```text
id
name
village
amount
description
createdOn
createdBy
updatedOn
updatedBy
gold
```

JPA lifecycle methods:

```java
@PrePersist
protected void onCreate()
```

Runs before a new record is inserted. It sets:

```text
createdOn
updatedOn
createdBy
updatedBy
```

```java
@PreUpdate
protected void onUpdate()
```

Runs before an existing record is updated. It sets:

```text
updatedOn
updatedBy
```

### 4.9 DTO Classes

DTOs are used for API request and response bodies.

Created DTO records:

```text
MoinoteRequestDTO
MoinoteResponseDTO
```

#### MoinoteRequestDTO

Used when creating or updating a moinote.

Fields:

```text
name
amount
village
description
gold
```

Validation:

```text
name must not be blank
amount must be positive
```

#### MoinoteResponseDTO

Used when sending moinote data back to the client.

Fields:

```text
id
name
description
amount
village
gold
createdOn
updatedOn
createdBy
updatedBy
```

## 5. Startup Bean Creation Flow

High-level startup order:

```text
MoiinotesApplication.main
        |
        v
SpringApplication.run
        |
        v
Create ApplicationContext
        |
        v
Load application.properties
        |
        v
Auto-configure Web MVC, Security, JPA, PostgreSQL
        |
        v
Component scan com.moiinote.moiinotes.*
        |
        v
Create beans:
  - JwtAuthenticationFilter
  - UsersService
  - SecurityConfig
  - PasswordEncoder
  - AuthenticationManager
  - SecurityFilterChain
  - CorsConfigurationSource
  - UsersController
  - MoiNoteController
  - InterviewConsoleController
  - MoiinoteService
  - GlobalExceptionHandler
  - Repository proxy implementations
        |
        v
Initialize embedded Tomcat
        |
        v
Application ready
```

## 6. Security Flow

Security is configured in `SecurityConfig`.

Current security rules:

```text
/api/auth/** -> public
/           -> public
all others  -> authenticated
```

The application uses stateless security:

```text
SessionCreationPolicy.STATELESS
```

That means:

- Server does not keep login sessions.
- Every protected request must send a JWT token.
- Token must be sent in the `Authorization` header.

Header format:

```http
Authorization: Bearer <jwt-token>
```

JWT validation flow:

```text
Request enters application
        |
        v
JwtAuthenticationFilter.doFilterInternal
        |
        v
Read Authorization header
        |
        v
If no Bearer token:
  - allow only configured public route
  - otherwise return 403
        |
        v
If Bearer token exists:
  - parse token
  - verify signature using SECRET_KEY
  - read username from subject
  - create UsernamePasswordAuthenticationToken
  - set authentication in SecurityContextHolder
        |
        v
Continue to controller
```

## 7. End-to-End Registration Flow

Endpoint:

```text
POST /api/auth/register
```

Example request:

```json
{
  "username": "vetri",
  "password": "password123"
}
```

Flow:

```text
Client sends POST /api/auth/register
        |
        v
JwtAuthenticationFilter checks route
        |
        v
Request is allowed because it is an auth route
        |
        v
UsersController.register receives request body
        |
        v
Extract username and plain password
        |
        v
PasswordEncoder hashes password using BCrypt
        |
        v
Create Users entity
        |
        v
UsersRepository.save(user)
        |
        v
Hibernate inserts row into users table
        |
        v
Return success message
```

Database result:

```text
users table receives username and encrypted password
```

## 8. End-to-End Login Flow

Endpoint:

```text
POST /api/auth/login
```

Example request:

```json
{
  "username": "vetri",
  "password": "password123"
}
```

Flow:

```text
Client sends POST /api/auth/login
        |
        v
UsersController.login receives request body
        |
        v
Create UsernamePasswordAuthenticationToken
        |
        v
AuthenticationManager.authenticate(...)
        |
        v
DaoAuthenticationProvider calls UsersService.loadUserByUsername
        |
        v
UsersService calls UsersRepository.findByUsername
        |
        v
Hibernate selects user from users table
        |
        v
BCrypt PasswordEncoder compares raw password with stored hash
        |
        v
If valid, UsersController creates JWT token
        |
        v
Return token to client
```

Example response:

```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9..."
}
```

Token expiry:

```text
24 hours from login time
```

## 9. End-to-End Create Moinote Flow

Endpoint:

```text
POST /moinote
```

Required header:

```http
Authorization: Bearer <jwt-token>
```

Example request:

```json
{
  "name": "Person Name",
  "amount": 1000,
  "village": "Village Name",
  "description": "Gift details",
  "gold": "1 gram"
}
```

Flow:

```text
Client sends POST /moinote with JWT token
        |
        v
JwtAuthenticationFilter validates token
        |
        v
Spring Security allows request
        |
        v
MoiNoteController.saveMoi receives request
        |
        v
@Valid validates MoinoteRequestDTO
        |
        v
MoiinoteService.create(request)
        |
        v
Create new Moinote entity
        |
        v
moiNoteRepository.save(moinote)
        |
        v
Before insert, @PrePersist on Moinote runs
        |
        v
createdOn, updatedOn, createdBy, updatedBy are assigned
        |
        v
Hibernate inserts row into moinote table
        |
        v
Service maps entity to MoinoteResponseDTO
        |
        v
Controller returns HTTP 201 Created
```

## 10. End-to-End Get All Moinotes Flow

Endpoint:

```text
GET /moinote
```

Required header:

```http
Authorization: Bearer <jwt-token>
```

Flow:

```text
Client sends GET /moinote
        |
        v
JWT filter validates token
        |
        v
MoiNoteController.getAll
        |
        v
MoiinoteService.getAll
        |
        v
moiNoteRepository.findAll
        |
        v
Hibernate selects all rows from moinote table
        |
        v
Each Moinote entity is converted to MoinoteResponseDTO
        |
        v
Return list of response DTOs
```

## 11. End-to-End Get Moinote By ID Flow

Endpoint:

```text
GET /moinote/{id}
```

Flow:

```text
Client sends GET /moinote/1
        |
        v
JWT filter validates token
        |
        v
MoiNoteController.findById
        |
        v
MoiinoteService.getById(id)
        |
        v
moiNoteRepository.findById(id)
        |
        v
If found:
  - map entity to MoinoteResponseDTO
  - return 200 OK
        |
        v
If not found:
  - throw ResourceNotFoundException
  - GlobalExceptionHandler returns 404 JSON response
```

## 12. End-to-End Update Moinote Flow

Endpoint:

```text
PUT /moinote/{id}
```

Flow:

```text
Client sends PUT /moinote/1 with JWT token
        |
        v
JWT filter validates token
        |
        v
MoiNoteController.update
        |
        v
MoiinoteService.update(id, request)
        |
        v
moiNoteRepository.findById(id)
        |
        v
If record exists:
  - update amount
  - update description
  - update gold
        |
        v
moiNoteRepository.save(moinote)
        |
        v
Before update, @PreUpdate runs
        |
        v
updatedOn and updatedBy are changed
        |
        v
Hibernate updates database row
        |
        v
Return updated MoinoteResponseDTO
```

Current behavior:

- `update` changes only `amount`, `description`, and `gold`.
- `name` and `village` are not updated even if they are sent in the request.

## 13. End-to-End Delete Moinote Flow

Endpoint:

```text
DELETE /moinote/{id}
```

Flow:

```text
Client sends DELETE /moinote/1 with JWT token
        |
        v
JWT filter validates token
        |
        v
MoiNoteController.delete
        |
        v
MoiinoteService.delete(id)
        |
        v
moiNoteRepository.findById(id)
        |
        v
If record exists:
  - moiNoteRepository.delete(moinote)
  - Hibernate deletes row
  - return 204 No Content
        |
        v
If record does not exist:
  - throw ResourceNotFoundException
  - GlobalExceptionHandler returns 404 JSON response
```

## 14. Error Handling Flow

Global error handling class:

```text
GlobalExceptionHandler
```

Handled cases:

```text
ResourceNotFoundException       -> 404 Not Found
MethodArgumentNotValidException -> 400 Bad Request
AccessDeniedException           -> 403 Forbidden
Exception                       -> 500 Internal Server Error
```

Validation example:

If `POST /moinote` receives blank `name`, validation fails because `MoinoteRequestDTO.name` has `@NotBlank`.

The response is returned as JSON with:

```text
timestamp
status
error
errors
```

## 15. Database Tables

Expected table for users:

```sql
CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    username VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL
);
```

Expected table for moinote based on the Java entity:

```sql
CREATE TABLE moinote (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    village VARCHAR(255) NOT NULL UNIQUE,
    amount NUMERIC(12, 2) NOT NULL,
    description VARCHAR(255),
    created_on TIMESTAMP NOT NULL,
    created_by VARCHAR(255) NOT NULL,
    updated_on TIMESTAMP NOT NULL,
    updated_by VARCHAR(255) NOT NULL,
    gold VARCHAR(255)
);
```

Important:

- The current `table.sql` does not fully match the `Moinote` entity.
- The entity uses column names like `created_on`, `created_by`, `updated_on`, and `updated_by`.
- The current `table.sql` uses names like `createdOn`, `createdBy`, `modifiedOn`, and `modifiedBy`.
- Since `ddl-auto=none`, this mismatch can cause runtime database errors unless the real PostgreSQL table matches the entity.

## 16. Complete Request Lifecycle

General protected API flow:

```text
HTTP Client
        |
        v
Embedded Tomcat
        |
        v
Spring Security Filter Chain
        |
        v
JwtAuthenticationFilter
        |
        v
Controller
        |
        v
Service
        |
        v
Repository
        |
        v
Hibernate / JPA
        |
        v
PostgreSQL
        |
        v
Repository
        |
        v
Service maps Entity to DTO
        |
        v
Controller returns ResponseEntity
        |
        v
JSON response to client
```

## 17. API Summary

Public endpoints:

```text
POST /api/auth/register
POST /api/auth/login
GET  /
```

Protected endpoints:

```text
GET    /interviewconsole
POST   /moinote
GET    /moinote
GET    /moinote/{id}
PUT    /moinote/{id}
DELETE /moinote/{id}
```

Note:

- `SecurityConfig` permits `/`, but `JwtAuthenticationFilter` currently has its own route check where `/` is commented out.
- Because the custom filter runs before the controller, `/` may still be blocked unless the filter route logic also allows it.

## 18. Recommended Reading Order For This Codebase

To understand the app quickly, read files in this order:

1. `MoiinotesApplication.java`
2. `application.properties`
3. `SecurityConfig.java`
4. `JwtAuthenticationFilter.java`
5. `UsersController.java`
6. `UsersService.java`
7. `UsersRepository.java`
8. `Users.java`
9. `MoiNoteController.java`
10. `MoiinoteService.java`
11. `MoiNoteRepository.java`
12. `Moinote.java`
13. `MoinoteRequestDTO.java`
14. `MoinoteResponseDTO.java`
15. `GlobalExceptionHandler.java`

## 19. Key Current-Code Observations

- JWT secret key is hardcoded in both `UsersController` and `JwtAuthenticationFilter`.
- The hardcoded JWT secret should normally move to `application.properties` or environment variables.
- Registration does not check whether username already exists before saving.
- `MoinoteService` constructor accepts `UsersRepository` but does not use it.
- `MoinoteRequestDTO.village` has no validation, but the entity requires village to be non-null.
- `Moinote.gold` is nullable in the Java entity, but the current `table.sql` says `gold` is not null.
- The delete controller returns `ResponseEntity<String>` but actually returns no content.
- The SQL script and entity mapping should be aligned before production usage.

