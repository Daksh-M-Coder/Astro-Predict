const express = require('express');
const path = require('path');
const fs = require('fs');
const marked = require('marked');
const pdfMake = require('pdfmake');
const PdfPrinter = require('pdfmake/src/printer');

const app = express();
const PORT = 3000;

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static('public'));

// Set EJS as templating engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Logging function to record all user interactions
function logInteraction(data) {
    const timestamp = new Date().toISOString();
    const logEntry = {
        timestamp,
        ...data
    };

    // Log to JSON file (in parent directory)
    const jsonLogPath = path.join(__dirname, '..', 'logs', 'interactions.json');
    let jsonData = [];
    if (fs.existsSync(jsonLogPath)) {
        const existingData = fs.readFileSync(jsonLogPath, 'utf8');
        if (existingData.trim()) {
            jsonData = JSON.parse(existingData);
        }
    }
    jsonData.push(logEntry);
    fs.writeFileSync(jsonLogPath, JSON.stringify(jsonData, null, 2));

    // Log to CSV file (in parent directory)
    const csvLogPath = path.join(__dirname, '..', 'logs', 'interactions.csv');
    const csvHeaders = ['timestamp', 'type', 'name', 'day', 'month', 'year', 'email', 'phone', 'address', 'ip', 'userAgent'];
    const csvRow = [
        `"${timestamp}"`,
        `"${data.type || ''}"`,
        `"${data.name || ''}"`,
        `"${data.day || ''}"`,
        `"${data.month || ''}"`,
        `"${data.year || ''}"`,
        `"${data.email || ''}"`,
        `"${data.phone || ''}"`,
        `"${data.address || ''}"`,
        `"${data.ip || ''}"`,
        `"${data.userAgent || ''}"`
    ].join(',');

    if (!fs.existsSync(csvLogPath)) {
        fs.writeFileSync(csvLogPath, csvHeaders.join(',') + '\n');
    }
    fs.appendFileSync(csvLogPath, csvRow + '\n');

    // Log to Markdown file (in parent directory)
    const mdLogPath = path.join(__dirname, '..', 'logs', 'interactions.md');
    const mdEntry = `
## Interaction Log - ${timestamp}

**Type:** ${data.type || 'N/A'}

**User Information:**
- Name: ${data.name || 'N/A'}
- Email: ${data.email || 'N/A'}
- Phone: ${data.phone || 'N/A'}
- Address: ${data.address || 'N/A'}

**Request Details:**
- Day: ${data.day || 'N/A'}
- Month: ${data.month || 'N/A'}
- Year: ${data.year || 'N/A'}
- IP Address: ${data.ip || 'N/A'}
- User Agent: ${data.userAgent || 'N/A'}

---

`;

    fs.appendFileSync(mdLogPath, mdEntry);
}

// Function to log user contact information
function logUserContact(data) {
    const timestamp = new Date().toISOString();
    const contactEntry = {
        timestamp,
        ...data
    };

    // Log to CSV file (in parent directory) for user contacts
    const csvContactPath = path.join(__dirname, '..', 'logs', 'user-given-contacts.csv');
    const csvHeaders = ['timestamp', 'name', 'email', 'phone', 'message'];
    const csvRow = [
        `"${timestamp}"`,
        `"${data.name || ''}"`,
        `"${data.email || ''}"`,
        `"${data.phone || ''}"`,
        `"${data.message || ''}"`
    ].join(',');

    if (!fs.existsSync(csvContactPath)) {
        fs.writeFileSync(csvContactPath, csvHeaders.join(',') + '\n');
    }
    fs.appendFileSync(csvContactPath, csvRow + '\n');
}

// Function to calculate Mulank (core number) from birth day only
function calculateMulank(day) {
    // Convert day to single digit (1-9) by adding digits
    let sum = 0;
    let temp = day;
    while (temp > 0) {
        sum += temp % 10;
        temp = Math.floor(temp / 10);
    }

    // If sum is still > 9, reduce again
    if (sum > 9) {
        temp = sum;
        sum = 0;
        while (temp > 0) {
            sum += temp % 10;
            temp = Math.floor(temp / 10);
        }
    }

    // Ensure result is between 1-9
    if (sum === 0) sum = 9; // Special case for day 0 (shouldn't happen)

    return sum;
}

// Function to calculate Bhagyank (destiny number) from full birth date
function calculateBhagyank(day, month, year) {
    // Sum all digits in DD/MM/YYYY
    let total = 0;

    // Add day digits
    let temp = day;
    while (temp > 0) {
        total += temp % 10;
        temp = Math.floor(temp / 10);
    }

    // Add month digits
    temp = month;
    while (temp > 0) {
        total += temp % 10;
        temp = Math.floor(temp / 10);
    }

    // Add year digits
    temp = year;
    while (temp > 0) {
        total += temp % 10;
        temp = Math.floor(temp / 10);
    }

    // Reduce to single digit
    let sum = total;
    while (sum > 9) {
        temp = sum;
        sum = 0;
        while (temp > 0) {
            sum += temp % 10;
            temp = Math.floor(temp / 10);
        }
    }

    // Ensure result is between 1-9
    if (sum === 0) sum = 9; // Special case (shouldn't happen with valid dates)

    return sum;
}

// Function to read markdown file and convert to HTML
function parseMarkdownFile(filePath) {
    try {
        const content = fs.readFileSync(filePath, 'utf8');
        return marked.parse(content);
    } catch (err) {
        console.error(`Error reading file ${filePath}:`, err);
        return `<p>Error loading content</p>`;
    }
}

// Routes
app.get('/', (req, res) => {
    // Log page visit
    logInteraction({
        type: 'page_visit',
        ip: req.ip,
        userAgent: req.get('User-Agent')
    });

    res.render('index');
});

app.post('/predict', (req, res) => {
    const { name, day, month, year, email, phone, address } = req.body;

    // Log prediction request
    logInteraction({
        type: 'prediction_request',
        name,
        day,
        month,
        year,
        email,
        phone,
        address,
        ip: req.ip,
        userAgent: req.get('User-Agent')
    });

    // Parse strings to integers for calculation
    const dObj = parseInt(day);
    const mObj = parseInt(month);
    const yObj = parseInt(year);

    // Calculate Mulank from birth day
    const mulank = calculateMulank(dObj);

    // Calculate Bhagyank from full birth date
    const bhagyank = calculateBhagyank(dObj, mObj, yObj);

    // Get current age
    const birthDate = new Date(yObj, mObj - 1, dObj);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }

    // Helper to get present numbers from DOB (1-9)
    function getPresentNumbers(d, m, y) {
        const digits = new Set();
        [d, m, y].forEach(num => {
            num.toString().split('').forEach(char => {
                const digit = parseInt(char);
                if (!isNaN(digit) && digit > 0) {
                    digits.add(digit);
                }
            });
        });
        return Array.from(digits).sort((a, b) => a - b);
    }

    // Helper to get missing numbers (1-9)
    function getMissingNumbers(present) {
        const missing = [];
        for (let i = 1; i <= 9; i++) {
            if (!present.includes(i)) {
                missing.push(i);
            }
        }
        return missing;
    }

    const presentNumbers = getPresentNumbers(dObj, mObj, yObj);
    const missingNumbers = getMissingNumbers(presentNumbers);

    // Load relevant data files
    const baseInfoPath = path.join(__dirname, 'data', `${mulank} ${getNumberName(mulank)} BASE INFO.md`);
    const ageTimelinePath = path.join(__dirname, 'data', `${mulank} ${getNumberName(mulank)} BTL.md`);

    // Karmic Lessons (Missing Numbers)
    let karmicLessonContent = '';
    for (const num of missingNumbers) {
        const kPath = path.join(__dirname, 'data', `Karmic Lesson ${num}.md`);
        const kContent = parseMarkdownFile(kPath);
        if (kContent && !kContent.includes('Error loading content')) {
            karmicLessonContent += `<div class="numerology-card"><h3>Num ${num}</h3>${kContent}</div>`;
        }
    }
    if (!karmicLessonContent) karmicLessonContent = '<p>No Karmic Lessons found (You have all numbers!).</p>';

    // Siddhi (Present Numbers)
    let siddhiContent = '';
    for (const num of presentNumbers) {
        const sPath = path.join(__dirname, 'data', `Siddhi ${num}.md`);
        const sContent = parseMarkdownFile(sPath);
        if (sContent && !sContent.includes('Error loading content')) {
            siddhiContent += `<div class="numerology-card"><h3>Num ${num}</h3>${sContent}</div>`;
        }
    }
    if (!siddhiContent) siddhiContent = '<p>No Siddhi credits found.</p>';

    // Chakra Connection (Present Numbers)
    let chakraContent = '';
    for (const num of presentNumbers) {
        // File pattern: "{num} Siddhi-Chakra Map.md"
        const cPath = path.join(__dirname, 'data', `${num} Siddhi-Chakra Map.md`);
        const cContent = parseMarkdownFile(cPath);
        if (cContent && !cContent.includes('Error loading content')) {
            chakraContent += `<div class="numerology-card"><h3>Num ${num}</h3>${cContent}</div>`;
        }
    }
    if (!chakraContent) chakraContent = '<p>No Chakra connections found.</p>';


    // Handle Powers file naming (Mulank based - Unchanged unless requested otherwise, user only mentioned the 3 above)
    const powersPath1 = path.join(__dirname, 'data', `${mulank} ${getNumberName(mulank)} Powers.md`);
    const powersPath2 = path.join(__dirname, 'data', `${mulank} ${getNumberName(mulank)}  Powers.md`);
    const powersPath = fs.existsSync(powersPath1) ? powersPath1 : powersPath2;

    // Handle Psychological file naming (Mulank based)
    const psychologicalPath1 = path.join(__dirname, 'data', `${mulank} ${getNumberName(mulank)} Psychological.md`);
    const psychologicalPath2 = path.join(__dirname, 'data', `${mulank} ${getNumberName(mulank)} Psychological.md`);
    const psychologicalPath = fs.existsSync(psychologicalPath1) ? psychologicalPath1 : psychologicalPath2;

    // Handle Inter-Relation file naming (Mulank based)
    const interRelationPath = path.join(__dirname, 'data', `Inter-Relation ${mulank}.md`);

    // Handle Bhagyank file naming
    const bhagyankPath = path.join(__dirname, 'data', `Bhagyank ${bhagyank}.md`);

    // Parse content for single-file sections
    const baseInfoContent = parseMarkdownFile(baseInfoPath);
    // karmicLessonContent, siddhiContent, chakraContent already generated above
    const ageTimelineContent = parseMarkdownFile(ageTimelinePath);
    const powersContent = parseMarkdownFile(powersPath);
    const psychologicalContent = parseMarkdownFile(psychologicalPath);
    // chakraContent already generated above
    const interRelationContent = parseMarkdownFile(interRelationPath);
    const bhagyankContent = parseMarkdownFile(bhagyankPath);

    // Debug logging
    console.log('DOB:', dObj, mObj, yObj);
    console.log('Present:', presentNumbers);
    console.log('Missing:', missingNumbers);

    res.render('report', {
        name,
        day,
        month,
        year,
        email,
        phone,
        address,
        age,
        mulank,
        bhagyank,
        baseInfoContent,
        karmicLessonContent,
        siddhiContent,
        ageTimelineContent,
        powersContent,
        psychologicalContent,
        chakraContent,
        interRelationContent,
        bhagyankContent
    });
});

// Library / Knowledge Base Mode
app.get('/library', (req, res) => {
    const dataDir = path.join(__dirname, 'data');

    // Structure: { "Mulank 1": [files...], "Mulank 2": [], ..., "Karmic Lessons": [], "Bhagyank": [], ... }
    const libraryData = {
        "Mulank 1 (Sun)": [],
        "Mulank 2 (Moon)": [],
        "Mulank 3 (Jupiter)": [],
        "Mulank 4 (Rahu)": [],
        "Mulank 5 (Mercury)": [],
        "Mulank 6 (Venus)": [],
        "Mulank 7 (Ketu)": [],
        "Mulank 8 (Saturn)": [],
        "Mulank 9 (Mars)": [],
        "Destiny Path (Bhagyank)": [],
        "Karmic Lessons": [],
        "Siddhi Credits": [],
        "Inter-Relations": []
    };

    try {
        const files = fs.readdirSync(dataDir);

        files.forEach(file => {
            if (!file.endsWith('.md')) return;

            const filePath = path.join(dataDir, file);
            let content = '';
            // Only read content if needed, but for a library we probably want to load it on demand via AJAX? 
            // Or just load all content now since it's text files?
            // User said "browse all". Let's load content but potentially hide it.
            // Text files are small (4KB). 80 files * 4KB = 320KB. totally fine to load all memory.
            try {
                content = parseMarkdownFile(filePath);
            } catch (e) { content = "Error loading."; }

            const fileObj = { name: file.replace('.md', ''), content: content, id: file.replace(/\s+/g, '_').replace('.md', '') };

            // Categorization Logic
            if (file.startsWith('Bhagyank')) {
                libraryData["Destiny Path (Bhagyank)"].push(fileObj);
            } else if (file.startsWith('Karmic Lesson')) {
                libraryData["Karmic Lessons"].push(fileObj);
            } else if (file.startsWith('Siddhi') && !file.includes('Chakra')) { // Siddhi 1.md
                libraryData["Siddhi Credits"].push(fileObj);
            } else if (file.startsWith('Inter-Relation')) {
                libraryData["Inter-Relations"].push(fileObj);
            } else {
                // Number based files: "1 Surya...", "1 Siddhi-Chakra..."
                const firstChar = file.charAt(0);
                if (firstChar >= '1' && firstChar <= '9') {
                    const keys = Object.keys(libraryData);
                    // Keys 0-8 correspond to 1-9
                    const keyIndex = parseInt(firstChar) - 1;
                    if (libraryData[keys[keyIndex]]) {
                        libraryData[keys[keyIndex]].push(fileObj);
                    }
                }
            }
        });

        // Sort each category by name
        Object.keys(libraryData).forEach(key => {
            libraryData[key].sort((a, b) => a.name.localeCompare(b.name));
        });

        res.render('library', { libraryData });

    } catch (err) {
        console.error("Library Error:", err);
        res.status(500).send("Error loading library.");
    }
});

// Export individual section as markdown
app.post('/export-section-markdown', (req, res) => {
    const { sectionName, sectionContent, userName } = req.body;

    // Log export request
    logInteraction({
        type: 'export_section_markdown',
        sectionName,
        userName,
        ip: req.ip,
        userAgent: req.get('User-Agent')
    });

    // Remove HTML tags and format content
    const cleanContent = `# ${userName}'s ${sectionName}\n\n${sectionContent.replace(/<[^>]*>/g, '')}`;

    // Set response headers for markdown download
    res.setHeader('Content-Type', 'text/markdown');
    res.setHeader('Content-Disposition', `attachment; filename="${userName}-${sectionName}.md"`);

    res.send(cleanContent);
});

// Export individual section as PDF
app.post('/export-section-pdf', async (req, res) => {
    const { sectionName, sectionContent, userName } = req.body;

    // Log export request
    logInteraction({
        type: 'export_section_pdf',
        sectionName,
        userName,
        ip: req.ip,
        userAgent: req.get('User-Agent')
    });

    try {
        // Define fonts for PDF
        const fonts = {
            Roboto: {
                normal: 'Helvetica',
                bold: 'Helvetica-Bold',
                italics: 'Helvetica-Oblique',
                bolditalics: 'Helvetica-BoldOblique'
            }
        };

        // Create document definition
        const docDefinition = {
            content: [
                {
                    text: `${userName}'s ${sectionName}`,
                    style: 'header'
                },
                {
                    text: '\n\n',
                },
                {
                    text: sectionContent.replace(/<[^>]*>/g, ''),
                    style: 'content'
                }
            ],
            styles: {
                header: {
                    fontSize: 22,
                    bold: true,
                    margin: [0, 0, 0, 20],
                    color: '#667eea'
                },
                content: {
                    fontSize: 12,
                    margin: [0, 0, 0, 10],
                    lineHeight: 1.5
                }
            },
            defaultStyle: {
                font: 'Roboto'
            }
        };

        // Create PDF
        const printer = new PdfPrinter(fonts);
        const pdfDoc = printer.createPdfKitDocument(docDefinition);

        // Set response headers
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${userName}-${sectionName}.pdf"`);

        // Pipe PDF to response
        pdfDoc.pipe(res);
        pdfDoc.end();
    } catch (error) {
        console.error('PDF generation error:', error);
        res.status(500).send('Error generating PDF');
    }
});

// Export all sections as markdown
app.post('/export-all-markdown', (req, res) => {
    const {
        name,
        baseInfoContent,
        bhagyankContent,
        karmicLessonContent,
        siddhiContent,
        powersContent,
        psychologicalContent,
        chakraContent,
        ageTimelineContent,
        interRelationContent
    } = req.body;

    // Log export request
    logInteraction({
        type: 'export_all_markdown',
        userName: name,
        ip: req.ip,
        userAgent: req.get('User-Agent')
    });

    // Combine all sections into one markdown document
    const fullContent = `# ${name}'s Complete Personality Report

## 🌟 Core Personality Profile
${baseInfoContent.replace(/<[^>]*>/g, '')}

## 🔮 Destiny Path & Life Purpose
${bhagyankContent.replace(/<[^>]*>/g, '')}

## 🌀 Karmic Lesson
${karmicLessonContent.replace(/<[^>]*>/g, '')}

## ✨ Earned Siddhi (Spiritual Credit)
${siddhiContent.replace(/<[^>]*>/g, '')}

## ⚡ Powers & Abilities
${powersContent.replace(/<[^>]*>/g, '')}

## 🧘 Psychological Profile
${psychologicalContent.replace(/<[^>]*>/g, '')}

## 🕉️ Chakra Connection
${chakraContent.replace(/<[^>]*>/g, '')}

## ⏰ Life Timeline Predictions
${ageTimelineContent.replace(/<[^>]*>/g, '')}

## 🔄 Inter-Relations
${interRelationContent.replace(/<[^>]*>/g, '')}`;

    // Set response headers for markdown download
    res.setHeader('Content-Type', 'text/markdown');
    res.setHeader('Content-Disposition', `attachment; filename="${name}-Complete-Report.md"`);

    res.send(fullContent);
});

// Export all sections as PDF
app.post('/export-all-pdf', async (req, res) => {
    const {
        name,
        baseInfoContent,
        bhagyankContent,
        karmicLessonContent,
        siddhiContent,
        powersContent,
        psychologicalContent,
        chakraContent,
        ageTimelineContent,
        interRelationContent
    } = req.body;

    // Log export request
    logInteraction({
        type: 'export_all_pdf',
        userName: name,
        ip: req.ip,
        userAgent: req.get('User-Agent')
    });

    try {
        // Define fonts for PDF
        const fonts = {
            Roboto: {
                normal: 'Helvetica',
                bold: 'Helvetica-Bold',
                italics: 'Helvetica-Oblique',
                bolditalics: 'Helvetica-BoldOblique'
            }
        };

        // Create document definition with all sections
        const docDefinition = {
            content: [
                {
                    text: `${name}'s Complete Personality Report`,
                    style: 'title'
                },
                {
                    text: '\n\n',
                },
                {
                    text: '🌟 Core Personality Profile',
                    style: 'sectionHeader'
                },
                {
                    text: baseInfoContent.replace(/<[^>]*>/g, ''),
                    style: 'content'
                },
                {
                    text: '\n\n',
                },
                {
                    text: '🔮 Destiny Path & Life Purpose',
                    style: 'sectionHeader'
                },
                {
                    text: bhagyankContent.replace(/<[^>]*>/g, ''),
                    style: 'content'
                },
                {
                    text: '\n\n',
                },
                {
                    text: '🌀 Karmic Lesson',
                    style: 'sectionHeader'
                },
                {
                    text: karmicLessonContent.replace(/<[^>]*>/g, ''),
                    style: 'content'
                },
                {
                    text: '\n\n',
                },
                {
                    text: '✨ Earned Siddhi (Spiritual Credit)',
                    style: 'sectionHeader'
                },
                {
                    text: siddhiContent.replace(/<[^>]*>/g, ''),
                    style: 'content'
                },
                {
                    text: '\n\n',
                },
                {
                    text: '⚡ Powers & Abilities',
                    style: 'sectionHeader'
                },
                {
                    text: powersContent.replace(/<[^>]*>/g, ''),
                    style: 'content'
                },
                {
                    text: '\n\n',
                },
                {
                    text: '🧘 Psychological Profile',
                    style: 'sectionHeader'
                },
                {
                    text: psychologicalContent.replace(/<[^>]*>/g, ''),
                    style: 'content'
                },
                {
                    text: '\n\n',
                },
                {
                    text: '🕉️ Chakra Connection',
                    style: 'sectionHeader'
                },
                {
                    text: chakraContent.replace(/<[^>]*>/g, ''),
                    style: 'content'
                },
                {
                    text: '\n\n',
                },
                {
                    text: '⏰ Life Timeline Predictions',
                    style: 'sectionHeader'
                },
                {
                    text: ageTimelineContent.replace(/<[^>]*>/g, ''),
                    style: 'content'
                },
                {
                    text: '\n\n',
                },
                {
                    text: '🔄 Inter-Relations',
                    style: 'sectionHeader'
                },
                {
                    text: interRelationContent.replace(/<[^>]*>/g, ''),
                    style: 'content'
                }
            ],
            styles: {
                title: {
                    fontSize: 26,
                    bold: true,
                    margin: [0, 0, 0, 30],
                    color: '#667eea'
                },
                sectionHeader: {
                    fontSize: 18,
                    bold: true,
                    margin: [0, 20, 0, 15],
                    color: '#764ba2'
                },
                content: {
                    fontSize: 12,
                    margin: [0, 0, 0, 10],
                    lineHeight: 1.5
                }
            },
            defaultStyle: {
                font: 'Roboto'
            }
        };

        // Create PDF
        const printer = new PdfPrinter(fonts);
        const pdfDoc = printer.createPdfKitDocument(docDefinition);

        // Set response headers
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${name}-Complete-Report.pdf"`);

        // Pipe PDF to response
        pdfDoc.pipe(res);
        pdfDoc.end();
    } catch (error) {
        console.error('PDF generation error:', error);
        res.status(500).send('Error generating PDF');
    }
});

// Handle contact form submissions
app.post('/contact', (req, res) => {
    const { name, email, phone, message } = req.body;

    // Log contact information
    logUserContact({
        name,
        email,
        phone,
        message
    });

    // Also log as general interaction
    logInteraction({
        type: 'contact_form_submission',
        name,
        email,
        phone,
        message,
        ip: req.ip,
        userAgent: req.get('User-Agent')
    });

    res.redirect('/?contact=success');
});

// Helper function to get number name
function getNumberName(number) {
    const names = {
        1: 'Surya',
        2: 'Chandra',
        3: 'Guru',
        4: 'Rahu',
        5: 'Budh',
        6: 'Shukra',
        7: 'Ketu',
        8: 'Shani',
        9: 'Mangal'
    };
    return names[number] || '';
}

// Start server if main module (Local Dev)
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Person Predictor app listening at http://localhost:${PORT}`);

        // Log server start
        logInteraction({
            type: 'server_start',
            port: PORT
        });
    });
}

// Export for Vercel / Serverless
module.exports = app;