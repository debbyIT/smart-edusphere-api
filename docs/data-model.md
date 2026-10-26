# Smart EduSphere: Initial Data Model

## 1. School
- id
- name
- email
- createdAt
- updatedAt

## 2. User
- id
- schoolId
- fullName
- email
- passwordHash
- role
- createdAt
- updatedAt

## 3. Classroom
- id
- schoolId
- name
- academicYear
- createdAt
- updatedAt

## 4. Student
- id
- schoolId
- classroomId
- admissionNumber
- firstName
- lastName
- dateOfBirth
- createdAt
- updatedAt