const axios = require('axios');

exports.handler = async (event, context) => {
    // ... (קבלת stopId והגדרת API_URL ו-payload נשארים זהים)
    const { stopId } = event.queryStringParameters;
    
    if (!stopId) {
        return { statusCode: 400, body: JSON.stringify({ error: 'Missing stopId parameter' }) };
    }
    
    const API_URL = 'https://busnearby.co.il/api/Arrival/GetNextStops';
    const payload = { 
        StopId: parseInt(stopId) 
    };

    try {
        // ***השינוי כאן: הוספת כותרת 'User-Agent'***
        const response = await axios.post(API_URL, payload, {
            headers: {
                // גורם לבקשה להיראות כמו דפדפן רגיל
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
            }
        });
        
        const data = response.data;

        // ... (שאר הקוד נשאר זהה)
        const line63Arrivals = data.LineArrivals
            .filter(line => line.Line.LineNumber === 63)
            .map(line => ({
                time: line.Arrivals[0] ? line.Arrivals[0].DisplayTime : 'אין מידע',
                route: line.Line.Destination
            }));
            
        return {
            statusCode: 200,
            headers: {
                'Access-Control-Allow-Origin': '*', 
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(line63Arrivals)
        };
    } catch (error) {
        console.error("Error fetching data:", error.message); // הדפסת הודעת שגיאה מפורטת
        return {
            statusCode: 500,
            body: JSON.stringify({ error: 'Failed to fetch external data or internal server error' })
        };
    }
};
