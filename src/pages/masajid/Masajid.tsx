import React, { useState, useEffect } from "react"
import {
    Box,
    Typography,
    Button,
    TextField,
    InputAdornment,
    CardContent,
    Card,
    Chip,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    FormControlLabel,
    Checkbox,
    Grid,
} from "@mui/material";
import MosqueIcon from "@mui/icons-material/Mosque";
import { jwtDecode } from "jwt-decode";
import { AUTH_TOKEN_KEY } from "../../constants/storageKeys";
import axios from "axios";
import toast from "react-hot-toast";

const Masajids = () => {
    const [search, setSearch] = useState("");
    const [userRole, setUserRole] = useState<string>("");
    const [open, setOpen] = useState(false);

    const [formData, setFormData] = useState({
        name: "",
        address: "",
        imam_sheikh: "",
        phone_number: "",
        capacity: "",
        weekly_attendance: "",
        available_programmes: "",
        additional_notes: "",
    });
    const [rows, setRows] = useState<any[]>([
        {
            id: 1,
            name: "Masjid Al-Noor",
            address: "123 Main Street, Northeast District",
            imam_sheikh: "Sheikh Abdullah",
            phone_number: "(555) 123-4567",
            capacity: "300 people",
            weekly_attendance: "250 people",
            active_programs: "Jummah Prayer Zakah Collection ,Youth Programs",
            status: "Active",
            last_visit: "2024-10-01"
        },
    ]);

    useEffect(() => {
        const token = localStorage.getItem("AUTH_TOKEN");
        if (token) {
            try {
                const decoded: any = jwtDecode(token);
                if (decoded.role) {
                    setUserRole(decoded.role.toLowerCase());
                    return;
                }
            } catch (err) {
                console.error("Invalid token:", err);
            }
        }

        const storedRole = localStorage.getItem("AUTH_USER");
        if (storedRole) {
            setUserRole(storedRole.toLowerCase());
        }
    }, []);

    const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value.toLowerCase();
        setSearch(value);
        const filtered = rows.filter(
            (row) =>
                row.name.toLowerCase().includes(value) ||
                row.address.toLowerCase().includes(value) ||
                (row.active_programs && row.active_programs.toLowerCase().includes(value))
        );
        setRows(filtered);
    };

    const handleOpen = () => setOpen(true);
    const handleClose = () => setOpen(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async () => {
        const newMasajid = {
            ...formData,
            capacity: formData.capacity ? parseInt(formData.capacity) : null,
            weekly_attendance: formData.weekly_attendance ? parseInt(formData.weekly_attendance) : null,
        };

        try {
            const token = localStorage.getItem(AUTH_TOKEN_KEY);

            const res = await axios.post(
                `${import.meta.env.VITE_API_URL}/api/masajid/add`,
                newMasajid,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                }
            );

            toast.success("Masajid added successfully!");
            console.log("Saved:", res.data);

            setRows([
                ...rows,
                {
                    id: rows.length + 1,
                    ...newMasajid,
                    status: "Active",
                    last_visit: new Date().toISOString().split("T")[0],
                },
            ]);

            setFormData({
                name: "",
                address: "",
                imam_sheikh: "",
                phone_number: "",
                capacity: "",
                weekly_attendance: "",
                available_programmes: "",
                additional_notes: "",
            });

            handleClose();
        } catch (err) {
            console.error("Error saving masajid:", err);
        }
    };

    return (
        <Box>
            <Typography variant="h4" fontWeight={600} sx={{ mt: {xs: 2, sm: 4} }}>Masajids Directory</Typography>
            <Box sx={{ mt: 4, p: 3, mb: 4, borderRadius: 2, boxShadow: 6, bgcolor: "#edf7ff" }}>
                <Typography variant="h6" fontWeight="400px" color="text.primary" sx={{ mb: 1 }}>
                    <MosqueIcon sx={{ color: "#2376dbff", fontSize: 24, mr: 1, }} />
                    Masajid Outreach Management
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    Coordinate with local masajids for fundraising, programs, and community outreach activities.
                </Typography>
            </Box>
            <Box
                display="flex"
                alignItems="center"
                justifyContent="space-between"
                gap={2}
                flexWrap="wrap"
                mt={2}
                mb={2}
            >
                <Typography variant="h6">Registered Masajids</Typography>
                <Box
                    display="flex"
                    alignItems="center"
                    gap={1}
                    sx={{ width: { xs: "100%", sm: "auto" } }}
                >
                    <TextField
                        placeholder="Search ..."
                        value={search}
                        onChange={handleSearch}
                        fullWidth
                        size="small"
                        variant="outlined"
                        sx={{ width: { xs: "100%", sm: 250, md: 320 } }}
                        slotProps={{
                            input: {
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <Box className="material-symbols-outlined">
                                            search
                                        </Box>
                                    </InputAdornment>
                                ),
                            },
                        }}
                    />

                    {userRole === "manager" && (
                        <Button
                            variant="contained"
                            onClick={handleOpen}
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
                            <Box className="inline-flex items-center justify-center gap-2">
                                <Box className="material-symbols-outlined">
                                    add
                                </Box>
                                <Box>New</Box>
                            </Box>
                        </Button>
                    )}
                </Box>
            </Box>
            <Box display="grid" gap={2} sx={{ width: "100%" }}>
                {rows.map((row) => (
                    <Card
                        key={row.id}
                        sx={{
                            borderRadius: 2,
                            boxShadow: 2,
                            borderLeft: "6px solid #466decff",
                        }}
                    >
                        <CardContent>
                            <Box
                                display="flex"
                                justifyContent="space-between"
                                alignItems="center"
                                mb={1}
                            >
                                <Typography variant="h6" fontWeight={600}>
                                    {row.name}
                                </Typography>
                                <Chip
                                    label={row.status}
                                    sx={{
                                        color: "#e3f2fd",
                                        backgroundColor: "#0e8640ff",
                                        fontWeight: 600,
                                    }}
                                />
                            </Box>

                            <Typography
                                variant="body2"
                                color="text.secondary"
                                sx={{ mb: 2 }}
                            >
                                {row.address}
                            </Typography>

                            <Grid container spacing={20} mb={2}>
                                <Grid size={{ xs: 6, sm: 6, md: 3 }}>
                                    <Typography variant="body2" color="text.secondary">
                                        Imam
                                    </Typography>
                                    <Typography variant="body2" color="text.primary" fontWeight={600}>
                                        {row.imam_sheikh}
                                    </Typography>
                                </Grid>
                                <Grid size={{ xs: 6, sm: 6, md: 3 }}>
                                    <Typography variant="body2" color="text.secondary">
                                        Contact
                                    </Typography>
                                    <Typography variant="body2" color="text.primary" fontWeight={600}>
                                        {row.phone_number}
                                    </Typography>
                                </Grid>
                                <Grid size={{ xs: 6, sm: 6, md: 3 }}>
                                    <Typography variant="body2" color="text.secondary">
                                        Capacity
                                    </Typography>
                                    <Typography variant="body2" color="text.primary" fontWeight={600}>
                                        {row.capacity}
                                    </Typography>
                                </Grid>
                                <Grid size={{ xs: 6, sm: 6, md: 3 }}>
                                    <Typography variant="body2" color="text.secondary">
                                        Weekly Attendance
                                    </Typography>
                                    <Typography variant="body2" color="text.primary" fontWeight={600}>
                                        {row.weekly_attendance}
                                    </Typography>
                                </Grid>
                            </Grid>

                            <Typography variant="body2" color="text.secondary">
                                Active Programs
                            </Typography>
                            <Typography variant="body2" color="text.primary" mb={2}>
                                {row.active_programs}
                            </Typography>

                            <Typography variant="body2" color="text.secondary">
                                Last Visit : &nbsp;
                                {row.last_visit}
                            </Typography>

                            <Grid container spacing={2}>
                                {["Schedule Visit", "Contact Imam", "View Program", "Edit Details"].map(
                                    (action) => (
                                        <Grid sx={{ mt:2, }} key={action}>
                                            <Button
                                                variant="outlined"
                                                fullWidth
                                                sx={{
                                                    borderColor: "#ccc",
                                                    color: "black",
                                                    textTransform: "none",
                                                    fontWeight: 500,
                                                }}
                                            >
                                                {action}
                                            </Button>
                                        </Grid>
                                    )
                                )}
                            </Grid>
                        </CardContent>
                    </Card>
                ))}
            </Box>
            <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
                <DialogTitle>Add New Masajid</DialogTitle>
                <DialogContent>
                    <Grid container spacing={2}>
                        <Grid size={{ xs: 12, sm: 12 }}>
                            <Typography variant="subtitle2" sx={{ mb: 0.5 }}>
                            Masajid Name *
                            </Typography>
                            <TextField
                                size="small"
                                label="Masajid Name"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                fullWidth
                            />
                        </Grid>

                        <Grid size={{ xs: 12, sm: 12 }}>
                             <Typography variant="subtitle2" sx={{ mb: 0.5 }}>
                                Address *
                            </Typography>
                            <TextField
                                size="small"
                                label="Full address including district"
                                name="address"
                                value={formData.address}
                                onChange={handleChange}
                                fullWidth
                            />
                        </Grid>

                        <Grid size={{ xs: 12, sm: 6 }}>
                            <Typography variant="subtitle2" sx={{ mb: 0.5 }}>
                                Imam/Sheikh *
                            </Typography>
                            <TextField
                                size="small"
                                label="Imam or Sheikh name"
                                name="imam_sheikh"
                                value={formData.imam_sheikh}
                                onChange={handleChange}
                                fullWidth
                            />
                        </Grid>

                        <Grid size={{ xs: 12, sm: 6 }}>
                            <Typography variant="subtitle2" sx={{ mb: 0.5 }}>
                                Contact Number
                            </Typography>
                            <TextField
                                size="small"
                                label="(555) 123-4567"
                                name="phone_number"
                                value={formData.phone_number}
                                onChange={handleChange}
                                fullWidth
                            />
                        </Grid>

                        <Grid size={{ xs: 12, sm: 6 }}>
                            <Typography variant="subtitle2" sx={{ mb: 0.5 }}>
                            Capacity
                            </Typography>
                            <TextField
                                size="small"
                                label="Maximum Capacity"
                                name="capacity"
                                value={formData.capacity}
                                onChange={handleChange}
                                fullWidth
                            />
                        </Grid>

                        <Grid size={{ xs: 12, sm: 6 }}>
                            <Typography variant="subtitle2" sx={{ mb: 0.5 }}>
                            Weekly Attendance
                            </Typography>
                            <TextField
                                size="small"
                                label="Averager weekly attendance"
                                name="weekly_attendance"
                                value={formData.weekly_attendance}
                                onChange={handleChange}
                                fullWidth
                            />
                        </Grid>

                        <Grid size={{ xs: 12, sm: 12 }}>
                            <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 500 }}>
                                Available Programs
                            </Typography>
                            <Grid container spacing={1}>
                                {[
                                    "Jummah Prayer",
                                    "Zakah Collection",
                                    "Youth Programs",
                                    "Sisters Programs",
                                    "Ramadan Programs",
                                    "Zakatul Fitr",
                                    "Educational Programs",
                                    "Community Events",
                                ].map((program) => (
                                    <Grid size={{ xs: 6, sm: 6 }} key={program}>
                                        <FormControlLabel
                                            control={
                                                <Checkbox
                                                    checked={formData.available_programmes
                                                        .split(", ")
                                                        .includes(program)}
                                                    onChange={(e) => {
                                                        let selected = formData.available_programmes
                                                            ? formData.available_programmes.split(", ")
                                                            : [];
                                                        if (e.target.checked) {
                                                            selected.push(program);
                                                        } else {
                                                            selected = selected.filter((p) => p !== program);
                                                        }
                                                        setFormData({
                                                            ...formData,
                                                            available_programmes: selected.join(", "),
                                                        });
                                                    }}
                                                />
                                            }
                                            label={program}
                                        />
                                    </Grid>
                                ))}
                            </Grid>
                        </Grid>

                        <Grid size={{ xs: 12, sm: 12 }}>
                            <Typography variant="subtitle2" sx={{ mb: 0.5 }}>
                                Additional Notes
                            </Typography>
                            <TextField
                                label="Additional information about the masajids..."
                                name="additional_notes"
                                value={formData.additional_notes}
                                onChange={handleChange}
                                fullWidth
                                multiline
                                rows={3}
                            />
                        </Grid>
                    </Grid>
                </DialogContent>

                <DialogActions>
                    <Button onClick={handleClose}>Cancel</Button>
                    <Button
                        variant="contained"
                        onClick={handleSubmit}
                        sx={{ backgroundColor: "#003f8a" }}
                    >
                        Save
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default Masajids;
