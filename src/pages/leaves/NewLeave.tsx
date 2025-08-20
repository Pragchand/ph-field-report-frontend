import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Box,
    TextField,
    Grid,
    Paper,
    MenuItem,
    Button,
    Typography,
} from "@mui/material";
import Sidebar from "../../layout/Sidebar";
import toast from "react-hot-toast";
import axios from "axios";
import { AUTH_TOKEN_KEY } from "../../constants/storageKeys";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";

interface LeaveFormData {
    employee_name: string;
    leave_type: string;
    start_date: string;
    end_date: string;
    reason: string;
    attachment: string;
}

const NewLeave = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState<LeaveFormData>({
        employee_name: "",
        leave_type: "",
        start_date: "",
        end_date: "",
        reason: "",
        attachment: "",
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFormData((prev) => ({
                ...prev,
                avatar_url: e.target.files![0].name,
            }));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            const token = localStorage.getItem(AUTH_TOKEN_KEY);
            if (!token) {
                toast.error("Token not found.");
                return;
            }

            const form = new FormData();
            form.append("employee_name", formData.employee_name);
            form.append("leave_type", formData.leave_type);
            form.append("start_date", formData.start_date);
            form.append("end_date", formData.end_date);
            form.append("reason", formData.reason);
            const fileInput = document.querySelector<HTMLInputElement>(
                'input[name="attachment"]'
            );
            if (fileInput?.files?.[0]) {
                form.append("attachment", fileInput.files[0]);
            }

            await axios.post(
                `${import.meta.env.VITE_API_URL}/api/leaves/add`,
                form,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "multipart/form-data",
                    },
                }
            );

            toast.success("Leave added successfully!");
            navigate("/leaves");
        } catch (error: any) {
            console.error(error);
            if (error.response?.data) {
                toast.error(`Failed: ${JSON.stringify(error.response.data)}`);
            } else {
                toast.error("Failed to add leave.");
            }
        }
    };

    return (
        <Box sx={{ minHeight: "100vh", bgcolor: "#f5f5f5", display: "flex" }}>
            <Sidebar />

            <Box
                sx={{
                    bgcolor: "#f5f5f5",
                    px: 2,
                    py: 2,
                    position: "absolute",
                    top: 0,
                    left: "240px",
                    right: 0,
                    minHeight: "100vh",
                }}
            >
                <Typography
                    variant="h4"
                    gutterBottom
                    sx={{ mb: 1, mt: 4, ml: 22, color: "black" }}
                >
                    New Leave
                </Typography>
                <Paper
                    elevation={4}
                    sx={{
                        p: 4,
                        borderRadius: 4,
                        width: "100%",
                        maxWidth: 800,
                        mx: "auto",
                    }}
                >
                    <LocalizationProvider dateAdapter={AdapterDateFns}>
                        <form onSubmit={handleSubmit}>
                            <Grid container spacing={3}>
                                <Grid size={{ xs: 12, sm: 6 }}>
                                    <TextField
                                        fullWidth
                                        label="Employee Name"
                                        name="employee_name"
                                        value={formData.employee_name}
                                        onChange={handleChange}
                                        required
                                    />
                                </Grid>

                                <Grid size={{ xs: 12, sm: 6 }}>
                                     <TextField
                                        select
                                        fullWidth
                                        label="Leave Type"
                                        name="leave_type"
                                        value={formData.leave_type}
                                        onChange={handleChange}
                                        required
                                    >
                                        <MenuItem value="casual">Casual</MenuItem>
                                        <MenuItem value="sick">Sick</MenuItem>
                                        <MenuItem value="annual">Annual</MenuItem>
                                    </TextField>
                                </Grid>

                                <Grid size={{ xs: 12, sm: 6 }}>
                                   <DatePicker
                                        label="Start Date"
                                        value={
                                            formData.start_date
                                                ? new Date(formData.start_date)
                                                : null
                                        }
                                        onChange={(newValue) =>
                                            setFormData((prev) => ({
                                                ...prev,
                                                start_date: newValue
                                                    ? newValue
                                                          .toISOString()
                                                          .split("T")[0]
                                                    : "",
                                            }))
                                        }
                                        slotProps={{
                                            textField: { fullWidth: true, required: true },
                                        }}
                                    />
                                </Grid>
                                <Grid size={{ xs: 12, sm: 6 }}>
                                   <DatePicker
                                        label="End Date"
                                        value={
                                            formData.end_date
                                                ? new Date(formData.end_date)
                                                : null
                                        }
                                        onChange={(newValue) =>
                                            setFormData((prev) => ({
                                                ...prev,
                                                end_date: newValue
                                                    ? newValue
                                                          .toISOString()
                                                          .split("T")[0]
                                                    : "",
                                            }))
                                        }
                                        slotProps={{
                                            textField: { fullWidth: true, required: true },
                                        }}
                                    />
                                </Grid>

                                <Grid size={{ xs: 12, sm: 6 }}>
                                    <TextField
                                        fullWidth
                                        label="Reason"
                                        name="reason"
                                        multiline
                                        rows={3}
                                        value={formData.reason}
                                        onChange={handleChange}
                                    />
                                </Grid>

                                <Grid size={{ xs: 12, sm: 6 }}>
                                    <TextField
                                        fullWidth
                                        name="attachment"
                                        type="file"
                                        onChange={handleFileChange}
                                    />
                                </Grid>
                                <Grid size={{ xs: 12, sm: 6 }}>
                                    <TextField
                                        fullWidth
                                        label="Venue / Masjid Name"
                                        name="venue"
                                        value={formData.venue}
                                        onChange={handleChange}
                                        required
                                    />
                                </Grid>
                            </Grid>
                            <Grid
                                size={{ xs: 12, sm: 12 }}
                                sx={{
                                    display: "flex",
                                    justifyContent: "flex-end",
                                    gap: 2,
                                    mt: 2,
                                }}
                            >
                                <Button
                                    variant="contained"
                                    onClick={() => navigate(-1)}
                                    sx={{
                                        backgroundColor: "#e9ecef",
                                        color: "#003f8a",
                                        fontWeight: 600,
                                        paddingY: 1,
                                        paddingX: 3,
                                        textTransform: "none",
                                        borderRadius: 5,
                                        "&:hover": {
                                            backgroundColor: "#ced4da",
                                        },
                                    }}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    variant="contained"
                                    type="submit"
                                    sx={{
                                        backgroundColor: "#003f8a",
                                        fontWeight: 600,
                                        paddingY: 1,
                                        paddingX: 3,
                                        textTransform: "none",
                                        borderRadius: 5,
                                        "&:hover": {
                                            backgroundColor: "#002e6b",
                                        },
                                    }}
                                >
                                    Add Leave
                                </Button>
                            </Grid>
                        </form>
                    </LocalizationProvider>
                </Paper>
            </Box>
        </Box>
    );
};

export default NewLeave;
