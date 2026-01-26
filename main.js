//~ Assignment 3 ~//

const path = require("node:path");
const fs = require("node:fs");

// **** PART 1: Core Modules **** //

//^* 1-
const bigFileAbsolutePath = path.resolve("./stream/big.txt");
const readFileStream1 = fs.createReadStream(bigFileAbsolutePath, {
  encoding: "utf-8",
  highWaterMark: 200,
  start: 1,
  end: 1000,
});

readFileStream1.on("data", (chunk) => {
  console.log("-----------------------------------");
  console.log(chunk);
  console.log("-----------------------------------");
});

//? ****************************************************** ?//
//? ****************************************************** ?//

//^* 2-
const sourceAbsolutePath = path.resolve("./stream/source.txt");
const destAbsolutePath = path.resolve("./stream/dest.txt");
const readFileStream2 = fs.createReadStream(sourceAbsolutePath, {
  encoding: "utf-8",
});
const writeFileStream2 = fs.createWriteStream(destAbsolutePath);

readFileStream2.on("data", (chunk) => {
  writeFileStream2.write("-----------------------------------\n");
  writeFileStream2.write(`${chunk}\n`);
  writeFileStream2.write("-----------------------------------\n");
});
//& or
readFileStream2.pipe(writeFileStream2); // to prevent back pressure problem

//? ****************************************************** ?//
//? ****************************************************** ?//

// ^* 3-
const dataAbsolutePath = path.resolve("./stream/data.txt");
const dataGZAbsolutePath = path.resolve("./stream/data.txt.gz");
const { createGzip } = require("node:zlib");
const gzip = createGzip();
const readFileStream3 = fs.createReadStream(dataAbsolutePath);
const writeFileStream3 = fs.createWriteStream(dataGZAbsolutePath);

readFileStream3.pipe(gzip).pipe(writeFileStream3);

//^ ****************************************************** ^//
//^ ****************************************************** ^//
//^ ****************************************************** ^//
//^ ****************************************************** ^//

// **** PART 2: CRUD Operations Using HTTP **** //

const http = require("node:http");
const port = 5000;
const users = JSON.parse(
  fs.readFileSync(path.resolve("./users.json"), {
    encoding: "utf-8",
  }),
);
const server = http.createServer((req, res) => {
  if (req.method == "GET" && req.url == "/") {
    res.writeHead(200, { "content-type": "application/json" });
    res.write(JSON.stringify({ message: "Welcome.." }));
    return res.end();
  }
  //^ 1
  else if (req.method == "POST" && req.url == "/users") {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
    });
    req.on("end", () => {
      let { name, email, age } = JSON.parse(body);
      let newUserData = {
        id: users[users.length - 1].id + 1,
        name,
        email,
        age,
      };
      let userExists = users.find((user) => {
        return user.email == newUserData.email;
      });
      if (userExists) {
        res.writeHead(409, { "content-type": "application/json" });
        res.write(JSON.stringify({ message: "User Email Already Exists!" }));
        return res.end();
      }
      users.push(newUserData);
      fs.writeFileSync(path.resolve("./users.json"), JSON.stringify(users));
      res.writeHead(201, { "content-type": "application/json" });
      res.write(JSON.stringify({ message: "done", users }));
      return res.end();
    });
  }
  //^ 2
  else if (req.method == "PATCH" && req.url.startsWith("/users/")) {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
    });
    req.on("end", () => {
      let { name, email, age } = JSON.parse(body);
      let userId = req.url.split("/")[2];
      let updatedUser = users.find((user) => {
        if (user.id == userId) {
          if (name != undefined) {
            user.name = name;
          }
          if (email != undefined) {
            user.email = email;
          }
          if (age != undefined) {
            user.age = age;
          }
          return user;
        }
      });
      if (!updatedUser) {
        res.writeHead(404, { "content-type": "application/json" });
        res.write(JSON.stringify({ message: "User Not Found!" }));
        return res.end();
      }
      fs.writeFileSync(path.resolve("./users.json"), JSON.stringify(users));
      res.writeHead(200, { "content-type": "application/json" });
      res.write(JSON.stringify({ message: "done", updatedUser }));
      return res.end();
    });
  }
  //^ 3
  else if (req.method == "DELETE" && req.url.startsWith("/users/")) {
    let userId = req.url.split("/")[2];
    let userIdx = users.findIndex((user) => {
      return user.id == userId;
    });
    if (userIdx == -1) {
      res.writeHead(404, { "content-type": "application/json" });
      res.write(JSON.stringify({ message: "User Not Found!" }));
      return res.end();
    }
    users.splice(userIdx, 1);
    fs.writeFileSync(path.resolve("./users.json"), JSON.stringify(users));
    res.writeHead(200, { "content-type": "application/json" });
    res.write(JSON.stringify({ message: "done", users }));
    return res.end();
  }
  //^ 4
  else if (req.method == "GET" && req.url == "/users") {
    res.writeHead(200, { "content-type": "application/json" });
    res.write(JSON.stringify({ users }));
    return res.end();
  }
  //^ 5
  else if (req.method == "GET" && req.url.startsWith("/users/")) {
    let userId = req.url.split("/")[2];
    let user = users.find((user) => {
      return user.id == userId;
    });
    if (!user) {
      res.writeHead(404, { "content-type": "application/json" });
      res.write(JSON.stringify({ message: "User Not Found!" }));
      return res.end();
    }
    res.writeHead(200, { "content-type": "application/json" });
    res.write(JSON.stringify({ message: "done", user }));
    return res.end();
  } else {
    res.writeHead(404, { "content-type": "application/json" });
    res.write(JSON.stringify({ message: "404 page not found!" }));
    return res.end();
  }
});
server.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});

//^ ****************************************************** ^//
//^ ****************************************************** ^//
//^ ****************************************************** ^//
//^ ****************************************************** ^//

// **** PART 3: Node Internals **** //

// ^* 1-
// Event loop is a scheduler that is responsible for deciding which asynchronous callback will be executed by monitoring call stack,
// and if the call stack is empty it pushes the asynchronous callback from queue (either callback queue or microtask queue)
// to the call stack to be executed by the single thread so enables non-blocking behavior in JS.

//? ****************************************************** ?//
//? ****************************************************** ?//

// ^* 2-
// Libuv is the C library that enables Node.js to perform non-blocking I/O and asynchronous tasks,
// it maintains a thread pool that executes these asynchronous tasks in background
// and sends the results to the event queue or microtask queue then,
// to the single thread via the event loop,
// so that JavaScript code can run efficiently without blocking the single thread.

//? ****************************************************** ?//
//? ****************************************************** ?//

// ^* 3-
// When there is an asynchronous task, it is send to libuv thread pool where 4 threads can handle this asynchronous task, or to OS (depending on the type of the task),
// and when it is completed,
// its asynchronous callback is sent to callback queue (timers, I/O) or microtask queue (promises, nextTick) and the event loop check
// if the call stack is empty, it sends the result from callback queue or microtask queue (high priority) to the call stack to be executed by the single thread.

//? ****************************************************** ?//
//? ****************************************************** ?//

// ^* 4-
// Call stack: The Call Stack is the place where (synchronous) JS code is executed by single thread.
// It follows a Last In, First Out order, meaning the last function pushed onto the stack runs first,
// and functions are removed from the stack after execution.

// Event queue: is where the (asynchronous) callbacks task waits to be executed after their tasks are completed by the 4 threads or OS,
// it waits for the call stack to become empty.

// Event loop: is the monitor that checks if the call stack is empty it moves asynchronous callback tasks from callback queue (event queue) or microtask queue to call stack to be executed by the single thread, then repeat this process.

//? ****************************************************** ?//
//? ****************************************************** ?//

// ^* 5-
// Thread pool is where 4 worker threads exist to perform asynchronous tasks in the background without blocking the single thread.
// its default size is 4 threads managed by libuv, you can change its size using this command:
// on windows cmd: set UV_THREADPOOL_SIZE=8 && node app.js
// on windows powershell: $env:UV_THREADPOOL_SIZE=8; node app.js
// on macOS/linux: UV_THREADPOOL_SIZE=8 node app.js

//? ****************************************************** ?//
//? ****************************************************** ?//

// ^* 6-
// for blocking code (synchronous), it enters the call stack, executes immediately by the single thread and then exit the call stack.
// No other tasks can run when blocking task is running, it blocks the single thread until it is completed.

// for non-blocking code (asynchronous), if it doesn't block the OS/CPU, it is handled by OS async apis like timers and network I/O,
// if it blocks OS/CPU, it enters libuv thread pool and assigned to a thread of the 4 threads like FS, compression tasks,
// when the thread or the OS async apis finishes the asynchronous work in the background without blocking the single thread, they send the asynchronous callback to the callback queue or microtask queue,
// the event loop checks if the call stack is empty, it moves this asynchronous callback from the callback queue or microtask queue to the call stack,
// then it is executed synchronously by the single (main) thread and removed from the call stack.
// It blocks the main thread only at the time it is executed synchronously and no other tasks can run in single thread until it finishes.
// But there can be other asynchronous tasks running in the background at the same time.
// There can be other tasks running at the time it is handled by libuv or OS in background, it doesn't block the single thread at that time,
// the single thread can handle another synchronous task or asynchronous callback at that time.
