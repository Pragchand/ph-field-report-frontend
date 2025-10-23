import React, { useState, useEffect } from "react"
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
import CardContent from "@mui/material/CardContent";
import Card from "@mui/material/Card";
import Chip from "@mui/material/Chip";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import FormControlLabel from "@mui/material/FormControlLabel";
import Checkbox from "@mui/material/Checkbox";
import Grid from "@mui/material/Grid";
import SearchIcon from "@mui/icons-material/Search";
import AddIcon from "@mui/icons-material/Add";
import MosqueIcon from "@mui/icons-material/Mosque";
import { jwtDecode } from "jwt-decode";
import { AUTH_TOKEN_KEY } from "../../constants/storageKeys";
import axios from "axios";
import toast from "react-hot-toast";
import { format } from "date-fns";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import CallIcon from "@mui/icons-material/Call";
import PeopleIcon from "@mui/icons-material/People";
import ScheduleVisitModal from "../../components/modals/ScheduleVisit";
import ContactImamModal from "../../components/modals/ContactImam";
import ViewProgramModal from "../../components/modals/ViewProgram";
import EditMasajidModal from "../../components/modals/EditMasajid";

const Masajids = () => {
    const [search, setSearch] = useState("");
    const [userRole, setUserRole] = useState<string>("");
    const [open, setOpen] = useState(false);
    const [programs, setPrograms] = useState<{ id: number; name: string }[]>([]);
    const [rows, setRows] = useState<any[]>([]);
    const [allRows, setAllRows] = useState<any[]>([]);
    const [regions, setRegions] = useState<any[]>([]);
    const [selectedRegion, setSelectedRegion] = useState("all");

    const [openVisit, setOpenVisit] = useState(false);
    const [openContact, setOpenContact] = useState(false);
    const [openView, setOpenView] = useState(false);
    const [openEdit, setOpenEdit] = useState(false);
    const [selectedMasajid, setSelectedMasajid] = useState<any>(null);


    const [formData, setFormData] = useState({
        name: "",
        address: "",
        imam_sheikh: "",
        phone_number: "",
        capacity: "",
        weekly_attendance: "",
        available_program_id: "",
        additional_notes: "",
    });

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

    useEffect(() => {
        const fetchMasajids = async () => {
            try {
                const token = localStorage.getItem(AUTH_TOKEN_KEY);
                const res = await axios.get(
                    `${import.meta.env.VITE_API_URL}/api/masajid/list`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );
                setRows(res.data);
                setAllRows(res.data);
                // console.log("Masajids", res.data);
            } catch (err) {
                console.error("Error fetching masajids:", err);
                toast.error("Failed to load masajids");
            }
        };

        fetchMasajids();
    }, []);

    useEffect(() => {
        const fetchPrograms = async () => {
            try {
                const token = localStorage.getItem(AUTH_TOKEN_KEY);
                const res = await axios.get(
                    `${import.meta.env.VITE_API_URL}/api/masajid/programs`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                setPrograms(res.data);
            } catch (err) {
                console.error("Error fetching programs:", err);
                toast.error("Failed to load programs");
            }
        };

        fetchPrograms();
    }, []);

    const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value.toLowerCase();
        setSearch(value);

        let filtered = allRows;

        if (value) {
            filtered = filtered.filter(
                (row) =>
                    row.name.toLowerCase().includes(value) ||
                    row.address.toLowerCase().includes(value) ||
                    (row.active_programs &&
                        row.active_programs.toLowerCase().includes(value))
            );
        }

        if (selectedRegion !== "all") {
            filtered = filtered.filter(
                (row) => String(row.region_id) === String(selectedRegion)
            );
        }

        setRows(filtered);
    };

    useEffect(() => {
        let filtered = allRows;

        if (selectedRegion !== "all") {
            filtered = filtered.filter(
                (row) => String(row.region_id) === String(selectedRegion)
            );
        }

        if (search) {
            filtered = filtered.filter(
                (row) =>
                    row.name.toLowerCase().includes(search.toLowerCase()) ||
                    row.address.toLowerCase().includes(search.toLowerCase())
            );
        }

        setRows(filtered);
    }, [selectedRegion]);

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
            available_program_id: formData.available_program_id
                ? formData.available_program_id.split(",").map(id => parseInt(id.trim()))
                : [],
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
                available_program_id: "",
                additional_notes: "",
            });

            handleClose();
        } catch (err) {
            console.error("Error saving masajid:", err);
        }
    };

    useEffect(() => {
        const fetchRegions = async () => {
            try {
                const token = localStorage.getItem(AUTH_TOKEN_KEY);
                const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/regions/`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                setRegions(res.data);
            } catch (err) {
                console.error("Error fetching regions:", err);
                toast.error("Failed to load regions");
            }
        };

        fetchRegions();
    }, []);


    return (
        <Box>
            <Typography
                variant="h5"
                fontWeight={600}
                sx={{
                    mt: { xs: 2, sm: 4, md: 0, lg: 0, },
                    position: "sticky",
                    top: 0,
                    zIndex: 10,
                }}>
                Masajids Directory
            </Typography>
            <Box
                sx={{
                    mt: 1,
                    p: 2,
                    // mb: 2, 
                    borderRadius: 2,
                    boxShadow: 6,
                    bgcolor: "#edf7ff",
                    position: "sticky",
                    top: 40,
                    zIndex: 9,
                }}
            >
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
            // mt={2}
            // mb={2}
            >
                <Typography variant="h6">Registered Masajids</Typography>
                <Box
                    display="flex"
                    alignItems="center"
                    justifyContent="space-between"
                    gap={2}
                    flexWrap="wrap"
                    mt={1}
                    mb={2}
                    sx={{
                        width: { xs: "100%", sm: "auto" },
                        position: "sticky",
                        top: 150,
                        bgcolor: "white",
                        zIndex: 8,
                        py: 1,
                    }}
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
                                        <SearchIcon />
                                    </InputAdornment>
                                ),
                            },
                        }}
                    />
                    <TextField
                        select
                        size="small"
                        label="Region"
                        value={selectedRegion}
                        onChange={(e) => setSelectedRegion(e.target.value)}
                        sx={{ width: 180 }}
                        SelectProps={{ native: true }}
                    >
                        <option value="all">All Regions</option>
                        {regions.map((region) => (
                            <option key={region.region_id} value={region.region_id}>
                                {region.region_name}
                            </option>
                        ))}
                    </TextField>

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
                                <AddIcon />
                                <Box>New</Box>
                            </Box>
                        </Button>
                    )}
                </Box>
            </Box>
            <Box display="grid" gap={2}
                sx={{
                    width: "100%",
                    maxHeight: "calc(98vh - 250px)",
                    overflowY: "auto",
                    pr: 1,
                }}
            >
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
                                <LocationOnIcon fontSize="small" sx={{ color: "gray" }} />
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
                                        <CallIcon fontSize="small" sx={{ color: "gray" }} />
                                        Contact
                                    </Typography>
                                    <Typography variant="body2" color="text.primary" fontWeight={600}>
                                        {row.phone_number}
                                    </Typography>
                                </Grid>
                                <Grid size={{ xs: 6, sm: 6, md: 3 }}>
                                    <Typography variant="body2" color="text.secondary">
                                        <PeopleIcon fontSize="small" sx={{ color: "gray" }} />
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
                            <Box display="flex" flexWrap="wrap" gap={1} mb={2}>
                                {row.programs && row.programs.length > 0 ? (
                                    row.programs.map((prog: { id: number; name: string }) => (
                                        <Chip key={prog.id} label={prog.name} color="primary" variant="outlined" />
                                    ))
                                ) : (
                                    <Typography variant="body2" color="text.secondary">
                                        No programs assigned
                                    </Typography>
                                )}
                            </Box>

                            <Typography variant="body2" color="text.secondary">
                                Last Visit : &nbsp;
                                {row.last_visited ? format(new Date(row.last_visited), "dd-MMM-yyyy") : "-"}
                            </Typography>

                            <Grid container spacing={2}>
                                {["Schedule Visit", "Contact Imam", "View Program", "Edit Details"].map((action) => (
                                    <Grid item xs={12} sm={6} md={3} key={action}>
                                        <Button
                                            variant="outlined"
                                            fullWidth
                                            sx={{
                                                borderColor: "#ccc",
                                                color: "black",
                                                textTransform: "none",
                                                fontWeight: 500,
                                            }}
                                            onClick={() => {
                                                setSelectedMasajid(row);

                                                if (action === "Schedule Visit") setOpenVisit(true);
                                                else if (action === "Contact Imam") setOpenContact(true);
                                                else if (action === "View Program") setOpenView(true);
                                                else if (action === "Edit Details") setOpenEdit(true);
                                            }}
                                        >
                                            {action}
                                        </Button>
                                    </Grid>
                                ))}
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
                                {programs.map((program) => (
                                    <Grid size={{ xs: 6, sm: 6 }} key={program.id}>
                                        <FormControlLabel
                                            control={
                                                <Checkbox
                                                    checked={formData.available_program_id
                                                        .split(",")
                                                        .map((id) => id.trim())
                                                        .includes(String(program.id))}
                                                    onChange={(e) => {
                                                        let selected = formData.available_program_id
                                                            ? formData.available_program_id.split(",").map((id) => id.trim())
                                                            : [];
                                                        if (e.target.checked) {
                                                            selected.push(String(program.id));
                                                        } else {
                                                            selected = selected.filter((id) => id !== String(program.id));
                                                        }
                                                        setFormData({
                                                            ...formData,
                                                            available_program_id: selected.join(","),
                                                        });
                                                    }}
                                                />
                                            }
                                            label={program.name}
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
            {selectedMasajid && (
                <>
                    <ScheduleVisitModal
                        open={openVisit}
                        onClose={() => setOpenVisit(false)}
                        masajidName={selectedMasajid.name}
                    />
                    <ContactImamModal
                        open={openContact}
                        onClose={() => setOpenContact(false)}
                        imamName={selectedMasajid.imam_sheikh}
                        phone={selectedMasajid.phone_number}
                    />
                    <ViewProgramModal
                        open={openView}
                        onClose={() => setOpenView(false)}
                        programs={selectedMasajid.programs || []}
                    />
                    <EditMasajidModal
                        open={openEdit}
                        onClose={() => setOpenEdit(false)}
                        masajidData={selectedMasajid}
                    />
                </>
            )}

        </Box>
    );
};

export default Masajids;
