import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
    Box,
    TextField,
    Grid,
    Paper,
    Button,
    Typography,
    MenuItem,
} from "@mui/material";
import Sidebar from "../../layout/Sidebar";
import toast from "react-hot-toast";
import axios from "axios";
import { AUTH_TOKEN_KEY } from "../../constants/storageKeys";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";

interface NewImam {
    imam_id: number;
    meeting_date: string | null;
    notes: string | null;
    employee_id: number | null;
}

interface User {
    id: number;
    name: string;
    role: string;
}

const NewImamMeeting = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const imamId = searchParams.get("id");
    const [users, setUsers] = useState<{ id: number; name: string }[]>([]);
    const [employees, setEmployees] = useState<User[]>([]);

    const [formData, setFormData] = useState<NewImam>({
        imam_id: imamId ? parseInt(imamId) : 0,
        meeting_date: "",
        notes: "",
        employee_id: null,
    });

    useEffect(() => {
        (async () => {
            try {
                const token = localStorage.getItem(AUTH_TOKEN_KEY);
                if (!token) {
                    localStorage.clear();
                    window.location.href = "/";
                    return;
                }
                const res = await fetch(`${import.meta.env.VITE_API_URL}/api/users`, {
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                });
                const data: User[] = await res.json();
                setUsers(data);

                const empRes = await fetch(`${import.meta.env.VITE_API_URL}/api/users/employees`, {
                    headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                    },
                });
                const employees: User[] = await empRes.json();
                setEmployees(employees);
            } catch (e) {
                console.error("Failed to load users", e);
            }
        })();
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value === "" ? null : isNaN(Number(value)) ? value : Number(value),
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            const token = localStorage.getItem(AUTH_TOKEN_KEY);
            if (!token) {
                localStorage.clear();
                window.location.href = "/";
                return;
            }
            await axios.post(`${import.meta.env.VITE_API_URL}/api/meetings/assign-imam`,
                formData,
                {
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            toast.success("Imam assigned successfully!");
            navigate("/meetings/imams");
        } catch (error: any) {
            console.error(error);
            if (error.response?.data) {
                toast.error(`Failed: ${JSON.stringify(error.response.data)}`);
            } else {
                toast.error("Failed to create assign imam to employee.");
            }
        }
    };

    return (
        <Box sx={{ display: "flex", bgcolor: "#f5f5f5", minHeight: "100vh" }}>
            <Sidebar />

            <Box
                sx={{
                    bgcolor: "#f5f5f5",
                    position: "absolute",
                    top: 0,
                    right: 0,
                    left: "260px",
                    minHeight: "100vh",
                    p: 2,
                }}
            >
                <Typography variant="h4" gutterBottom sx={{ mb: 2, mt: 4 }}>
                    New Imam Meeting
                </Typography>
                <Paper
                    elevation={4}
                    sx={{ p: 4, borderRadius: 4, maxWidth: 800, m: 4 }}
                >
                    <LocalizationProvider dateAdapter={AdapterDateFns}>
                        <form onSubmit={handleSubmit}>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <TextField
                                    select
                                    fullWidth
                                    label="Assign to Employee"
                                    name="employee_id"
                                    value={formData.employee_id || ""}
                                    onChange={handleChange}
                                    required
                                    sx={{ mb: 2 }}
                                >
                                    <MenuItem value="">
                                        Select Employee
                                    </MenuItem>
                                    {employees.map((emp) => (
                                        <MenuItem key={emp.id} value={emp.id}>
                                            {emp.name}
                                        </MenuItem>
                                    ))}
                                </TextField>
                            </Grid>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <TextField
                                    multiline
                                    fullWidth
                                    rows={4}
                                    label="Notes"
                                    name="notes"
                                    value={formData.notes}
                                    onChange={handleChange}
                                    sx={{ mb: 2 }}
                                />
                            </Grid>

                            <Grid size={{ xs: 12, sm: 6 }}>
                                <DatePicker
                                    label="Meeting Date"
                                    value={formData.meeting_date ? new Date(formData.meeting_date) : null}
                                    onChange={(newValue) =>
                                        setFormData((prev) => ({
                                            ...prev,
                                            meeting_date: newValue
                                                ? newValue.toISOString().split("T")[0]
                                                : "",
                                        }))
                                    }
                                    slotProps={{
                                        textField: { fullWidth: true, required: true },
                                    }}
                                />
                            </Grid>
                            <Grid
                                size={12}
                                sx={{
                                    display: "flex",
                                    justifyContent: "flex-end",
                                    gap: 2,
                                    mt: 4,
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
                                    Assign Imam
                                </Button>
                            </Grid>
                        </form>
                    </LocalizationProvider>
                </Paper>
            </Box>
        </Box>
    );
};

export default NewImamMeeting;
