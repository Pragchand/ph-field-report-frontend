import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import CircularProgress from "@mui/material/CircularProgress";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import IconButton from "@mui/material/IconButton";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import RefreshIcon from '@mui/icons-material/Refresh';
import Sidebar from "../../layout/Sidebar";
import { AUTH_TOKEN_KEY } from "../../constants/storageKeys";
import { format } from "date-fns";

interface Imam {
    id: number;
    imam_name: string;
    email_address?: string | null;
    phone_number?: string | null;
    region_id?: number | null;
    status?: boolean;
    created_at?: string;
}

const ImamDetail = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [imam, setImam] = useState<Imam | null>(null);
    const [loading, setLoading] = useState(true);

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = e.target;

        setImam((prev) =>
            prev ? { ...prev, [name]: value } : prev
        );
    };

    useEffect(() => {
        const fetchImam = async () => {
            try {
                const token = localStorage.getItem(AUTH_TOKEN_KEY);
                if (!token) {
                    localStorage.clear();
                    window.location.href = "/";
                    return;
                }

                const response = await fetch(
                    `${import.meta.env.VITE_API_URL}/api/imams/${id}`,
                    {
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }

                const data: Imam = await response.json();
                setImam(data);
            } catch (error) {
                console.error("Failed to fetch imam detail:", error);
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            fetchImam();
        }
    }, [id]);

    if (loading) {
        return (
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    minHeight: "100vh",
                }}
            >
                <CircularProgress />
            </Box>
        );
    }

    if (!imam) {
        return (
            <Box sx={{ p: 4, ml: "260px" }}>
                <Typography color="error">
                    Imam not found or an error occurred.
                </Typography>
            </Box>
        );
    }

    return (
        <Box sx={{ minHeight: "100vh", bgcolor: "#f5f5f5", display: "flex" }}>
            <Sidebar />
            <Box
                sx={{
                    bgcolor: "#f5f5f5",
                    p: 4,
                    position: "absolute",
                    top: 0,
                    right: 0,
                    left: "260px",
                    minHeight: "100vh",
                }}
            >
                <Box className="flex items-center gap-2">
                    <IconButton onClick={() => window.history.back()}>
                        <ArrowBackIcon fontSize="small" />
                    </IconButton>
                    <Typography variant="h5" fontWeight="bold" color="black">
                        Imam Detail
                    </Typography>
                    <IconButton onClick={() => window.location.reload()}>
                            <RefreshIcon fontSize="small" />
                    </IconButton>
                </Box>

                <Paper elevation={2} sx={{ p: 3, borderRadius: 2 }}>
                    <Box>
                        <Typography variant="subtitle2" color="text.secondary">
                            Name
                        </Typography>
                        <TextField
                            fullWidth
                            name="name"
                            value={imam.imam_name}
                            onChange={handleChange}
                        />
                    </Box>
                    <Box>
                        <Typography variant="subtitle2" color="text.secondary">
                            Email
                        </Typography>
                        <TextField
                            fullWidth
                            name="email"
                            value={imam.email_address}
                            onChange={handleChange}
                        />
                    </Box>
                    <Box>
                        <Typography variant="subtitle2" color="text.secondary">
                            Phone Number
                        </Typography>
                        <TextField
                            fullWidth
                            name="phone_number"
                            value={imam.phone_number}
                            onChange={handleChange}
                        />
                    </Box>
                    <Box>
                        <Typography variant="subtitle2" color="text.secondary">
                            Date
                        </Typography>
                        <TextField
                            fullWidth
                            name="created_at"
                            value={
                                imam.created_at
                                ? format(new Date(imam.created_at), "dd-MM-yyyy")
                                : ""
                            }
                            onChange={handleChange}
                            InputProps={{
                                readOnly: true,
                            }}
                        />
                    </Box>
                    <Box sx={{ textAlign: "right", mt: 4 }}>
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
                            Update Imam
                        </Button>
					</Box>
                </Paper>
            </Box>
        </Box>
    );
};

export default ImamDetail;
