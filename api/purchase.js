// File: api/purchase.js (Vercel Serverless Function - FINAL DEBUG VERSION)

// Use require for compatibility with CommonJS environments (Vercel Node.js)
const { createClient } = require('@supabase/supabase-js'); 

// Load environment variables (Vercel automatically handles these)
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://liwjgydaiyzvqfxcjlsp.supabase.co';
// WARNING: The variable name below MUST match the one used during client creation.
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imxpd2pneWRhaXl6dnFmeGNqbHNwIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NDkzOTY3NiwiZXhwIjoyMDgwNTE1Njc2fQ.YxaE88jptcEiRa2y2EWSN9areeO5YL3DDKrMa-6KFuM';

// Initialize Supabase client with the Service Role Key for elevated privileges
// FIX: Using the correct variable name: supabaseServiceKey
const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey); 

/**
 * Serverless handler function for merchant purchase.
 */
const purchaseHandler = async (req, res) => {
    // 1. Check for POST request
    if (req.method !== 'POST') {
        // Guarantee a JSON response on failure
        return res.status(405).json({ status: 'error', message: 'Method Not Allowed' });
    }

    try {
        // 2. Extract Parameters
        const { buyerId, merchantEmail, amount } = req.body;

        // 3. Validation
        if (!buyerId || !merchantEmail || typeof amount !== 'number' || amount <= 0) {
            return res.status(400).json({ status: 'error', message: 'Invalid buyer, merchant email, or amount provided.' });
        }
        
        // 4. Call the atomic PostgreSQL function
        const { data, error } = await supabaseAdmin.rpc('purchase_from_merchant_atomic', {
            buyer_id_input: buyerId,
            merchant_email_input: merchantEmail,
            purchase_amount: amount,
        });

        // 5. Handle Database Errors
        if (error) {
            console.error('PostgreSQL Error:', error.message);
            // Return a 400 error if the function fails (e.g., insufficient funds)
            return res.status(400).json({ 
                status: 'error', 
                message: error.message || 'Database function failed.' 
            });
        }

        // 6. Send Success Response
        return res.status(200).json(data);

    } catch (error) {
        // 7. Handle internal server errors and guarantee a JSON body
        console.error('Serverless Function Catch Error:', error.message);
        return res.status(500).json({ status: 'error', message: `Internal Server Error: ${error.message}` });
    }
};

// EXPORT FIX: Use module.exports for guaranteed Vercel Node.js compatibility
module.exports = purchaseHandler;