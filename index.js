import { dataBase } from "./dataBase.js";
import http from "node:http";

function idCounter(arr) {
    let newId = arr.length + 1;
    return newId;
}

function addStudent(data) {
    const name = data.name;
    const age = data.age;
    dataBase[dataBase.length] = {
        id: idCounter(dataBase),
        name: name,
        age: age,
    };
}

let totalReq = 0;
let lastReqTime = 0;
let stdCounts = 0;

const server = http.createServer((req, res) => {
    if (req.method === "GET" && req.url === "/students") {
        totalReq++;
        lastReqTime = new Date().toISOString();
        console.log(`${req.method} ${req.url}`);

        const data = {
            status: "ok",
            students: dataBase,
        };

        setTimeout(() => {
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify(data));
        }, 500);

        return;
    }

    if (req.method === "POST" && req.url === "/students") {
        totalReq++;
        lastReqTime = new Date().toISOString();
        let body = "";

        req.on("data", (chunk) => {
            body += chunk.toString();
        });

        req.on("end", () => {
            try {
                const parsedData = JSON.parse(body);
                addStudent(parsedData);

                res.writeHead(200, { "Content-Type": "application/json" });
                res.end(
                    JSON.stringify({
                        status: "ok",
                        data: dataBase,
                    }),
                );
            } catch (error) {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(
                    JSON.stringify({
                        success: false,
                        error: "Invalid JSON format",
                    }),
                );
            }
        });

        return;
    } else if (req.method === "POST" && req.url !== "/students") {
        totalReq++;
        lastReqTime = new Date().toISOString();
        res.writeHead(405, { "Content-Type": "application/json" });
        res.end(JSON.stringify("Method Not Ellowed!"));
    }

    if (req.method === "GET" && req.url === "/stats") {
        totalReq++;
        lastReqTime = new Date().toISOString();
        stdCounts = dataBase.length;

        const data = {
            status: "ok",
            totalRequests: totalReq,
            lastRequestTime: lastReqTime,
            studentsCount: stdCounts,
        };

        (res.writeHead(200, { "Content-Type": "application/json" }),
            res.end(JSON.stringify(data)));

        return;
    }

    res.writeHead(404, { "Content-Type": "application/json" });
    res.end({ error: "Not found!" });
});

server.listen(3000, () => {
    console.log("Server is runnig on http://localhost:3000");
});
