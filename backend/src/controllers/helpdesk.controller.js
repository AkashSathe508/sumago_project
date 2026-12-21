
export const helpdesk = (req,res)=>{
    res.status(200).json({
        success: true,
        message: "Helpdesk is working fine",
        timestamp: new Date().toISOString()
    });
}