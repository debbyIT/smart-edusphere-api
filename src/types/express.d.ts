declare global{
    namespace Express {
        interface Request {
            user?: {
                id: string;
                email: string | null;
                schoolId: string;
                membershipId: string;
                role: {
                    id: string;
                    code: string;
                    name: string;
                };
            };
        }
    }
}

export {};