import { ParentRelationship } from "../../generated/prisma/enums";
import { findActiveMembershipWithRoleCode } from "../repositories/membership.repository";
import { createParentStudentLink, findParentStudentLink } from "../repositories/parentStudent.repository";
import { findActiveStudentById } from "../repositories/student.repository";

export const linkParentToStudentService = async (
    parentId: string,
    studentId: string,
    relation: ParentRelationship,
    schoolId: string
) => {
    // Check that the parent belongs to this school
    const parent = await findActiveMembershipWithRoleCode(parentId, schoolId, "PARENT");

    if (!parent) {
        throw new Error("Parent not found in this school");
    }

    // Check that the student belongs to this school
    const student = await findActiveStudentById(schoolId, studentId);

    if (!student) {
        throw new Error("Student not found in this school");
    }

    // Check for an existing relationship
    const existingLink = await findParentStudentLink(parentId, studentId);

    if (existingLink) {
        throw new Error("Parent is already linked to this student");
    }

    return createParentStudentLink(
        parentId,
        studentId,
        relation
    );
};