
import supabase from "../config/supabase.js";

const testStorage = async () => {
    try {
        const { data, error } = await supabase.storage
            .getBucket("module3-attachments");

        if (error) {
            throw error;
        }

        console.log("Supabase Storage connected successfully!");
        console.log("Bucket name:", data.name);
        console.log("Public bucket:", data.public);
    } catch (error) {
        console.error("Storage connection failed:", error.message);
    }
};

testStorage();
