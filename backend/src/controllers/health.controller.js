
export const getHealth = (req, res) => {

    res.status(200).json({
        success: true,
        message: "Backend server is healthy",
        timestamp: new Date().toISOString()
    });

};

