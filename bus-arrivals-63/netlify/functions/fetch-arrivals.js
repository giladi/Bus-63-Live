const axios = require('axios');

exports.handler = async (event, context) => {
    // קבלת מזהה התחנה מהאתר הקטן שלנו
    const { stopId } = event.queryStringParameters;
    
    if (!stopId) {
        return { statusCode: 400, body: JSON.stringify({ error: 'Missing stopId parameter' }) };
    }
    
    // כתובת ה-API של האתר BusNearby שבו אנחנו "מגרדים" את הנתונים
    const API_URL = 'https://busnearby.co.il/api/Arrival/GetNextStops';
    // הנתונים שאנחנו שולחים לשרת החיצוני
    const payload = { 
        StopId: parseInt(stopId) 
    };

    try {
        // שליחת הבקשה לשרת החיצוני דרך ה-Proxy
        const response = await axios.post(API_URL, payload);
        const data = response.data;

        // סינון רק לקו 63 ועיבוד הנתונים לפורמט פשוט יותר
        const line63Arrivals = data.LineArrivals
            .filter(line => line.Line.LineNumber === 63)
            .map(line => ({
                time: line.Arrivals[0] ? line.Arrivals[0].DisplayTime : 'אין מידע',
                route: line.Line.Destination
            }));
            
        // מחזיר את הנתונים לאתר שלנו ומאפשר CORS
        return {
            statusCode: 200,
            headers: {
                'Access-Control-Allow-Origin': '*', 
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(line63Arrivals)
        };
    } catch (error) {
        console.error("Error fetching data:", error);
        return {
            statusCode: 500,
            body: JSON.stringify({ error: 'Failed to fetch external data' })
        };
    }
};
