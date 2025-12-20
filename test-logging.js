const fs = require('fs');
const path = require('path');

// Test logging function
function testLog() {
    const timestamp = new Date().toISOString();
    const logEntry = {
        timestamp,
        type: 'test',
        message: 'Testing logging functionality'
    };
    
    // Log to JSON file (in parent directory)
    const jsonLogPath = path.join(__dirname, 'logs', 'test.json');
    console.log('JSON Log Path:', jsonLogPath);
    
    try {
        let jsonData = [];
        if (fs.existsSync(jsonLogPath)) {
            const existingData = fs.readFileSync(jsonLogPath, 'utf8');
            if (existingData.trim()) {
                jsonData = JSON.parse(existingData);
            }
        }
        jsonData.push(logEntry);
        fs.writeFileSync(jsonLogPath, JSON.stringify(jsonData, null, 2));
        console.log('Successfully wrote to JSON file');
    } catch (error) {
        console.error('Error writing to JSON file:', error);
    }
}

testLog();