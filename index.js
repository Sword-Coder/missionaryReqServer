var corsOptions = {
    // origin: ['http://localhost:4000', 'http://ibcd.atentmaker.com:1302'],
    origin: '*',
    optionsSuccessStatus: 200,
    credentials: true,
    exposedHeaders: ["set-cookie"]
}

const express = require("express");
const http = require('http');
const {Server} = require('socket.io');
const path = require('path'); // Add this line

const app = express();
app.use(express.json()); // For parsing application/json
app.use(express.urlencoded({ extended: true })); // For parsing application/x-www-form-urlencoded

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*', // Allow all origins
    methods: ['GET', 'POST']
  }
});

// Start the server
// const PORT = 1302;
const PORT = 4000;
server.listen(PORT, () => {
  console.log(`Server is listening on port ${PORT}`);
});

// WebSocket connection
io.on("connection", (socket) => {
  console.log("New client connected:", socket.id);

  socket.on("requestFamily", (data) => {
    console.log("Received requestFamily:", data);
    socket.emit("familyData", { ...data, confirmed: true });
  });

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

var cors = require('cors');
const fs = require('fs');
const { exec } = require('child_process');

app.use(express.json()); 

app.use(cors(corsOptions));

// Load your missionary data from the JSON file
let missionaryData;
fs.readFile('./missionaries.json', 'utf8', (err, data) => {
    if (err) {
        console.error('Error reading missionaries.json:', err);
        return;
    }
    missionaryData = JSON.parse(data); // Parse the JSON data
});


// Load your missionary data (assuming it's in missionaries.json)
//const missionaryData = require('./missionaries.json').families;

app.get('/', (req, res) => {
    // console.log("Hello")
    // console.log("Serving reqMissionary.html");
    res.sendFile(__dirname + '/reqMissionary.html');
});

app.use(express.static(__dirname));

    // Queue to hold requests
    let requestQueue = [];
    let requestCounter = 0;
    let showingFamily = false; 
    var currentReqDeviceId = null;

    console.log(requestQueue)

    function enqueueRequest(newRequest) {
        requestQueue.push(newRequest);
        if (!showingFamily) {
            processQueue();
        }
    }
    function processQueue() {
    if (requestQueue.length === 0) {
        showingFamily = false;
        return;
    }

    showingFamily = true;
    const { familyDetails, deviceId, requestCount, numberOnQueue } = requestQueue[0];

    // Emit the current missionary to the front-end
    io.emit('update-missionary', {
        familyDetails,
        trackingInfo: { deviceId, requestCount },
        numberOnQueue
    });

    // Wait 40 seconds, then remove and continue with the next
    if (deviceId === currentReqDeviceId) {
        requestQueue.shift();
        showingFamily = false;

        // If no more requests, explicitly clear the queue (precautionary)
        if (requestQueue.length === 0) {
            requestQueue = []; // This clears any lingering reference
            requestCounter = 0; // 🔁 Reset counter
        }

        setTimeout(() => {
            processQueue();
        }, 30000); // 30 seconds before it moves to the next family on queue.
    } else {
    setTimeout(() => {
        requestQueue.shift();
        showingFamily = false;
        currentReqDeviceId = deviceId
        // If no more requests, explicitly clear the queue (precautionary)
        if (requestQueue.length === 0) {
            requestQueue = []; // This clears any lingering reference
            requestCounter = 0; // 🔁 Reset counter
        }
        processQueue();
    }, 30000);
    }
}


// Route to handle the POST request for missionary data
app.post('/api/missionary', (req, res) => {
    // Process the queue
    // 1. Get Device ID and Request Count from Headers
    const deviceId = req.headers['x-device-id']; // Headers are usually lowercased by Express
    const requestCount = req.headers['x-request-count'];

    if (currentReqDeviceId === null) {
        currentReqDeviceId = deviceId
    }
    // 2. Log or process this information
    console.log(`Request from Device ID: ${deviceId}, Request Count: ${requestCount}`);
    // 3. Get familyName from the request body
    const familyName = req.body.familyName;
    
    requestCounter++;

    if (!familyName) {
        return res.status(400).json({ message: 'familyName is required in the request body.' });
    }

    console.log('Received request body:', req.body);
    // console.log(`Received request for family: ${familyName}`);

    const familyDetails = missionaryData.families.find(
        family => family.missionaryFamily === familyName
    );
    // Add the request to the queue
    // requestQueue.push({ reqById: deviceId, timesRequested: requestCount, requestedMissionary: familyDetails, reqNum: requestCounter, });
    console.log(requestQueue)
    let numbering = requestQueue.length
    // console.log(numbering)
    // res.status(200).json({...familyDetails, trackingInfo: {deviceId, requestCount}, numberOnQueue: numbering}); // Send the found family details as JSON
    // console.log(requestQueue)
    
    if (familyDetails) {
    const numberOnQueue = requestQueue.length + 1;
    enqueueRequest({ familyDetails, deviceId, requestCount, numberOnQueue });
    res.status(200).json({
        ...familyDetails,
        trackingInfo: { deviceId, requestCount },
        numberOnQueue
    });
    } else {
    res.status(404).json({ message: 'Missionary family not found.' });
    }
});



// Path to the JSON file
const jsonFilePath = './missionaries.json';
// Function to read the JSON file
function readMissionaries(callback) {
    fs.readFile(jsonFilePath, 'utf8', (err, data) => {
        if (err) {
            console.error('Error reading the file:', err);
            return callback(err);
        }
        try {
            const missionaries = JSON.parse(data);
            callback(null, missionaries);
        } catch (parseError) {
            console.error('Error parsing JSON:', parseError);
            callback(parseError);
        }
    });
}

// Function to write to the JSON file
function writeMissionaries(missionaries, callback) {
    const jsonData = JSON.stringify(missionaries, null, 2); // Pretty print with 2 spaces
    fs.writeFile(jsonFilePath, jsonData, 'utf8', (err) => {
        if (err) {
            console.error('Error writing to the file:', err);
            return callback(err);
        }
        callback(null);
    });
}

const multer = require('multer');

// Configure multer to preserve original filename
const storage = multer.diskStorage({
  destination: 'uploads/',
  filename: (req, file, cb) => {
    cb(null, file.originalname); // Keeps the original filename
  }
});

const upload = multer({ storage }); // Temporarily stores files in an 'uploads' folder

// Route to modify a missionary family
app.put('/editMissionary/:familyName', upload.single('familyPhotoFile'), (req, res) => {
    console.log("Here's the current request >>>>>>>>>>");
    const familyName = req.params.familyName;
    const updatedData = req.body; // Expecting the updated data in the request body
    const imageFile = req.file; // Contains the uploaded file

    console.log("Family Name: >>>>>>>>>>>>>>>>" + familyName);
    console.log("Updated Data:", updatedData);
    console.log("The image file:", imageFile);

    // If an image was uploaded, SCP it to the Pi
     if (imageFile) {
    //    const scpCommand = `scp ${imageFile.path} raspi@192.168.5.117:/home/raspi/missionary_images`;
        const scpCommand = `scp ${imageFile.path} raspi@192.168.5.117:/home/raspi/missionWall/spa`;
       exec(scpCommand, (error) => {
         if (error) {
           console.error('SCP failed:', error);
           return res.status(500).json({ error: 'Failed to transfer image to Pi' });
         }
         // Optional: Delete the temporary file after transfer
         fs.unlinkSync(imageFile.path);
         // Proceed to update the database now that the image is transferred
         updateMissionaryData(); // 🡐 call a function that handles the rest
       });
    }  else {
        updateMissionaryData();
    }

    readMissionaries((err, missionaries) => {
        if (err) {
            return res.status(500).json({ message: 'Error reading missionaries data.' });
        }

        // Find the family to update
        const familyIndex = missionaries.families.findIndex(family => family.missionaryFamily === familyName);
        if (familyIndex === -1) {
            return res.status(404).json({ message: 'Missionary family not found.' });
        }

        // Update the family data
        const familyDataToUpdate = missionaries.families[familyIndex];

        // Merge updated data
        familyDataToUpdate.missionaryFamily = updatedData.missionaryFamily;
        familyDataToUpdate.missionField = updatedData.missionField;
        // Update family members, prayer requests, and updates
        familyDataToUpdate.familyMembers = updatedData.familyMembers.map(member => JSON.parse(member));
        familyDataToUpdate.prayerRequests = updatedData.prayerRequests;
        familyDataToUpdate.updates = updatedData.updates;

        // Parse familyMembers, prayerRequests, and updates if they are strings
        // if (updatedData.familyMembers) {
        //     familyDataToUpdate.familyMembers = {};
        //     Object.entries(updatedData.familyMembers).forEach(([key, value]) => {
        //         if (value) {
        //             familyDataToUpdate.familyMembers[key] = JSON.parse(value); // Parse the JSON string
        //         }
        //     });
        // }
        // if (updatedData.prayerRequests) {
        //     familyDataToUpdate.prayerRequests = {};
        //     Object.entries(updatedData.prayerRequests).forEach(([key, value]) => {
        //         if (value) {
        //             familyDataToUpdate.prayerRequests[key] = value; // Directly assign the value
        //         }
        //     });
        // }
        // if (updatedData.updates) {
        //     familyDataToUpdate.updates = {};
        //     Object.entries(updatedData.updates).forEach(([key, value]) => {
        //         if (value) {
        //             familyDataToUpdate.updates[key] = value; // Directly assign the value
        //         }
        //     });
        // }

        // Handle the uploaded image file if it exists
        if (imageFile) {
            familyDataToUpdate.familyPhoto = imageFile.originalname; // Update the family photo field
        }

        // Write the updated data back to the file
        writeMissionaries(missionaries, (writeErr) => {
            if (writeErr) {
                return res.status(500).json({ message: 'Error writing updated data.' });
            }
            res.status(200).json({ message: 'Missionary family updated successfully.' });
        });
    });
});



// Get updates of Missionaries
app.get('/api/listOfMissionaries', (req, res) => {
    console.log(req.body); // This will log the request body, which might be empty for a GET request without a body
    const filePath = path.join(__dirname, 'missionaries.json'); // Construct the full path to your JSON file
    fs.readFile(filePath, 'utf8', (err, data) => {
        if (err) {
            console.error('Error reading missionaries.json:', err);
            return res.status(500).json({ error: 'Failed to load missionary data.' });
        }
        try {
            const missionariesData = JSON.parse(data);
            res.json(missionariesData); // Send the parsed JSON data
        } catch (parseError) {
            console.error('Error parsing missionaries.json:', parseError);
            res.status(500).json({ error: 'Failed to parse missionary data.' });
        }
    });
});

// Example of a new route to respond with "Ok"
app.post('/addMissionary', (req, res) => {
    console.log(req.body)
    res.json({ message: "Ok" }); // Respond with JSON containing "Ok"

});



// Catch-all for any other GET requests (optional, but good for debugging)
app.get('*', (req, res) => {
    if (req.url.startsWith('/socket.io')) return; // let Socket.IO handle it
    console.log(`Unhandled GET request for: ${req.url}`);
    res.status(404).send('Not Found');
});

// app.listen(4000, () => {
//     console.log('LISTENING on 4000');
// });