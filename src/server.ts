import express from 'express';
const app = express();
const port = 3000;

app.use(express.json());

app.get("/health", (req, res) =>{
    res.status(200).json({
        status: "ok",
        message: "Smart Edusphere API is running"
    });
});

app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});