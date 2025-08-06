

// if (familyDetails) {
    // // io.emit('update-missionary', familyDetails, trackingInfo: {deviceId, requestCount}, numberOnQueue: numbering); // ⬆️ Push to frontend
    // io.emit('update-missionary', {
    // familyDetails,
    // trackingInfo: { deviceId, requestCount },
    // numberOnQueue: numbering
    // });

    // res.status(200).json({...familyDetails, trackingInfo: {deviceId, requestCount}, numberOnQueue: numbering}); // Send the found family details as JSON
    // console.log(requestQueue)
    // // processQueue();
    // } else {
    //     res.status(404).json({ message: 'Missionary family not found.' }); // Send a 404 if not found
    // }
    // Process the next request in the queue

// If an image was uploaded, SCP it to the Pi
    //  if (imageFile) {
    //    const scpCommand = `scp ${imageFile.path} raspi@192.168.5.117:/home/raspi/missionary_images`;
    //    exec(scpCommand, (error) => {
    //      if (error) {
    //        console.error('SCP failed:', error);
    //        return res.status(500).json({ error: 'Failed to transfer image to Pi' });
    //      }
    //      // Optional: Delete the temporary file after transfer
    //      fs.unlinkSync(imageFile.path);
         
    //      // Proceed to update database
    //      res.status(200).json({ message: 'Image uploaded and data updated!' });
    //    });
    // }


//     // Route to modify a missionary family
// app.put('/editMissionary/:familyName', upload.single('familyPhotoFile'), (req, res) => {
//     console.log("Here's the current request >>>>>>>>>>");
//     // Log the family name
//     const familyName = req.params.familyName;
//     console.log("Family Name: >>>>>>>>>>>>>>>>" + familyName);
//     // Log the updated data
//     const updatedData = req.body; // Expecting the updated data in the request body
//     console.log("Updated Data:", updatedData); // Log the updated data object
//     // Log the image file
//     const imageFile = req.file; // Contains the uploaded file
//     console.log("The image file:", imageFile); // Log the image file object directly

//     // If an image was uploaded, SCP it to the Pi
//     //  if (imageFile) {
//     //    const scpCommand = `scp ${imageFile.path} raspi@192.168.5.117:/home/raspi/missionary_images`;
//     //    exec(scpCommand, (error) => {
//     //      if (error) {
//     //        console.error('SCP failed:', error);
//     //        return res.status(500).json({ error: 'Failed to transfer image to Pi' });
//     //      }
//     //      // Optional: Delete the temporary file after transfer
//     //      fs.unlinkSync(imageFile.path);
         
//     //      // Proceed to update database
//     //      res.status(200).json({ message: 'Image uploaded and data updated!' });
//     //    });
//     // }
    
//     readMissionaries((err, missionaries) => {
//         if (err) {
//             return res.status(500).json({ message: 'Error reading missionaries data.' });
//         }
//         // Find the family to update
//         const familyIndex = missionaries.families.findIndex(family => family.missionaryFamily === familyName);
//         if (familyIndex === -1) {
//             return res.status(404).json({ message: 'Missionary family not found.' });
//         }
//         // Update the family data
//         missionaries.families[familyIndex] = { ...missionaries.families[familyIndex], ...updatedData };
//         // Write the updated data back to the file
//         writeMissionaries(missionaries, (writeErr) => {
//             if (writeErr) {
//                 return res.status(500).json({ message: 'Error writing updated data.' });
//             }
//             res.status(200).json({ message: 'Missionary family updated successfully.' });
//         });
//     });
// });

// app.put('/editMissionary/:familyName', upload.single('familyPhotoFile'), (req, res) => {
//     console.log("Here's the current request >>>>>>>>>>");
//     const familyName = req.params.familyName;
//     const updatedData = req.body; // Expecting the updated data in the request body
//     const imageFile = req.file; // Contains the uploaded file

//     console.log("Family Name: >>>>>>>>>>>>>>>>" + familyName);
//     console.log("Updated Data:", updatedData);
//     console.log("The image file:", imageFile);

//     readMissionaries((err, missionaries) => {
//         if (err) {
//             return res.status(500).json({ message: 'Error reading missionaries data.' });
//         }

//         // Find the family to update
//         const familyIndex = missionaries.families.findIndex(family => family.missionaryFamily === familyName);
//         if (familyIndex === -1) {
//             return res.status(404).json({ message: 'Missionary family not found.' });
//         }

//         // Update the family data
//         const familyDataToUpdate = missionaries.families[familyIndex];

//         // Merge updated data
//         familyDataToUpdate.missionaryFamily = updatedData.missionaryFamily;
//         familyDataToUpdate.missionField = updatedData.missionField;

//         // Parse familyMembers, prayerRequests, and updates if they are strings
//         if (updatedData.familyMembers) {
//             familyDataToUpdate.familyMembers = JSON.parse(updatedData.familyMembers);
//         }
//         if (updatedData.prayerRequests) {
//             familyDataToUpdate.prayerRequests = JSON.parse(updatedData.prayerRequests);
//         }
//         if (updatedData.updates) {
//             familyDataToUpdate.updates = JSON.parse(updatedData.updates);
//         }

//         // Handle the uploaded image file if it exists
//         if (imageFile) {
//             familyDataToUpdate.familyPhoto = imageFile.originalname; // Update the family photo field
//         }

//         // Write the updated data back to the file
//         writeMissionaries(missionaries, (writeErr) => {
//             if (writeErr) {
//                 return res.status(500).json({ message: 'Error writing updated data.' });
//             }
//             res.status(200).json({ message: 'Missionary family updated successfully.' });
//         });
//     });
// });

// function populateDropdown() {

//             //First Version of Populating my dropdown.
//             // missionaryData.families.forEach(family => {
//             //     const option = document.createElement('option');
//             //     option.value = family.missionaryFamily;
//             //     option.textContent = family.missionaryFamily;
//             //     selectElement.appendChild(option);
//             // }); 

//             //Second Version of Populating my dropdown.
//             missionaryData.families.forEach(family => {
//             const option = document.createElement('option');
//             option.value = family.missionaryFamily;

//             const familyLabel = family.missionaryFamily.padEnd(20, ' ');
//             option.textContent = `${familyLabel} - ${family.missionField}`;
//             selectElement.appendChild(option);
//             });
//         }