const http = require('http');
const fs = require('fs').promises;
const path = require('path');
const { text } = require('stream/consumers');

const PORT = 3000;

const Pages = path.join(__dirname, 'Pages');
const DB = path.join(__dirname, 'DB', 'DB.json');

const server = http.createServer(async (req, res) => {

    const onReqUrl = req.url.match(/\/usersData\/([0-9]+$)/);

    if (req.url === '/') {
        const html = await fs.readFile(path.join(Pages, 'index.html'), 'utf-8')
        res.writeHead(200, { "content-type" : "text/html" })
        res.write(html); 
        res.end();
    }
    else if (req.url === '/usersData' && req.method === 'GET') {
        const gotoDB = await fs.readFile(path.join(DB), 'utf-8')
        res.writeHead(200, { "content-type" : "application/json" })
        res.end(gotoDB);
    }
    else if (onReqUrl && req.method === 'GET') {
        const id = Number(onReqUrl[1]);
        const usersMoment = JSON.parse(await fs.readFile(path.join(DB), 'utf-8'))
        const user = usersMoment.users.find(person => person.id === id);
        if (!user) {
            res.writeHead(404, { "content-type": "application/json" });
            return res.end(JSON.stringify({ error: "User not found" }));
        }
        res.writeHead(200, { "content-type" : "application/json" })
        res.end(JSON.stringify(user));
    }
    else {
        const errorPage = await fs.readFile(path.join(Pages, 'err.html'), 'utf-8')
        res.writeHead(404, { "content-type" : "text/html" })
        res.write(errorPage);
        res.end();
    }
})

server.listen(PORT, (err) => {
    err ? console.log('server error', err) : console.log(`server running port: ${PORT}`);
})