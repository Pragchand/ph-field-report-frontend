import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import Grid from "@mui/material/Grid";
import MenuItem from "@mui/material/MenuItem";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import toast from "react-hot-toast";
import axios from "axios";
import { AUTH_TOKEN_KEY } from "../../constants/storageKeys";
import { jwtDecode } from "jwt-decode";

interface DecodedToken {
    sub: string;
    name: string;
    email: string;
    role: string;
    exp: number;
}

interface MonthlySchedule {
    month_name: string;
    planned_value: number;
}

interface EventType {
    event_type_id: number;
    event_type_name: string;
    event_type_slug: string;
}

interface EventData {
    event_type_name: string;
    num_events_or_people: number;
    expected_amount_per_unit: number;
    total_expected_amount: number;
    notes: string;
    manager_id: number | null;
    region_id: number | null;
    region_name?: string;
    monthly_schedule: MonthlySchedule[];
    event_details: {
        venue?: string;
        box_location?: string;
        date?: string;
        contact_person?: string;
        contact?: string;
    };
}

interface NewEventModalProps {
    open: boolean;
    onClose: () => void;
}

const months = [
    "Jan",
    "Feb",
    "Mar",
    "April",
    "May",
    "June",
    "July",
    "Aug",
    "Sept",
    "Oct",
    "Nov",
    "Dec",
];

const NewEventModal = ({ open, onClose }: NewEventModalProps) => {
    const navigate = useNavigate();
    const [eventTypes, setEventTypes] = useState<EventType[]>([]);
    const [selectedMonths, setSelectedMonths] = useState<string[]>([]);
    const [formData, setFormData] = useState<EventData>({
        event_type_name: "",
        region_id: null,
        num_events_or_people: 0,
        expected_amount_per_unit: 0,
        total_expected_amount: 0,
        notes: "",
        manager_id: null,
        monthly_schedule: [],
        event_details: {},
    });

    useEffect(() => {
        const fetchDropdownData = async () => {
            try {
                const token = localStorage.getItem(AUTH_TOKEN_KEY);
                if (!token) return;

                const [regionsResponse, eventTypesResponse] = await Promise.all([
                    axios.get(`${import.meta.env.VITE_API_URL}/api/regions`, {
                        headers: { Authorization: `Bearer ${token}` },
                    }),
                    axios.get(`${import.meta.env.VITE_API_URL}/api/events/types`, {
                        headers: { Authorization: `Bearer ${token}` },
                    }),
                ]);

                const regionsData = regionsResponse.data;
                setEventTypes(eventTypesResponse.data);

                if (regionsData.length === 1) {
                    setFormData((prev) => ({
                        ...prev,
                        region_id: regionsData[0].region_id,
                        region_name: regionsData[0].region_name,
                    }));
                }
            } catch (error) {
                toast.error("Failed to load form data.");
            }
        };

        fetchDropdownData();
    }, []);

    useEffect(() => {
        const totalEvents = formData.monthly_schedule.reduce(
            (sum, month) => sum + month.planned_value,
            0
        );
        const totalAmount = totalEvents * formData.expected_amount_per_unit;

        setFormData((prev) => ({
            ...prev,
            num_events_or_people: totalEvents,
            total_expected_amount: totalAmount,
        }));
    }, [formData.monthly_schedule, formData.expected_amount_per_unit]);

    const handleMainChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: ["expected_amount_per_unit"].includes(name)
                ? Number(value)
                : value,
        }));
    };

    const handleMonthCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const month = e.target.name;
        if (e.target.checked) {
            setSelectedMonths((prev) => [...prev, month]);
            setFormData((prev) => ({
                ...prev,
                monthly_schedule: [
                    ...prev.monthly_schedule,
                    { month_name: month, planned_value: 0 },
                ],
            }));
        } else {
            setSelectedMonths((prev) => prev.filter((m) => m !== month));
            setFormData((prev) => ({
                ...prev,
                monthly_schedule: prev.monthly_schedule.filter(
                    (m) => m.month_name !== month
                ),
            }));
        }
    };

    const handleMonthlyChange = (
        e: React.ChangeEvent<HTMLInputElement>,
        monthName: string
    ) => {
        const value = parseInt(e.target.value) || 0;
        setFormData((prev) => ({
            ...prev,
            monthly_schedule: prev.monthly_schedule.map((month) =>
                month.month_name === monthName
                    ? { ...month, planned_value: value }
                    : month
            ),
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem(AUTH_TOKEN_KEY);
            if (!token) return;

            const selectedEventType = eventTypes.find(
                (type) => type.event_type_name === formData.event_type_name
            );

            const decoded: DecodedToken = jwtDecode(token);
            const managerId = Number(decoded.sub);

            const payload = {
                ...formData,
                manager_id: managerId,
                event_type_slug: selectedEventType?.event_type_slug,
            };

            await axios.post(`${import.meta.env.VITE_API_URL}/api/events`, payload, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
            });

            toast.success("Event created successfully!");
            onClose();
            navigate(
                `/fundraising/events/${formData.event_type_name
                    .toLowerCase()
                    .replace(/\s/g, "-")}`
            );
        } catch (error) {
            toast.error("Failed to create event.");
        }
    };

    return (
        <Box>
            <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
                <DialogTitle>New Event</DialogTitle>
                <DialogContent dividers>
                    <form onSubmit={handleSubmit}>
                        <Grid container spacing={2} sx={{ mt: 1 }}>
                            {/* Event Type */}
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <TextField
                                    select
                                    fullWidth
                                    label="Event Type"
                                    name="event_type_name"
                                    value={formData.event_type_name}
                                    onChange={handleMainChange}
                                    required
                                >
                                    {eventTypes.map((eventType) => (
                                        <MenuItem
                                            key={eventType.event_type_id}
                                            value={eventType.event_type_name}
                                        >
                                            {eventType.event_type_name}
                                        </MenuItem>
                                    ))}
                                </TextField>
                            </Grid>

                            {/* Region (readonly) */}
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <TextField
                                    fullWidth
                                    label="Region"
                                    value={formData.region_name || ""}
                                    InputProps={{ readOnly: true }}
                                />
                            </Grid>

                            {/* Expected amount */}
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <TextField
                                    fullWidth
                                    label="Expected $/event/person"
                                    name="expected_amount_per_unit"
                                    type="number"
                                    value={formData.expected_amount_per_unit}
                                    onChange={handleMainChange}
                                />
                            </Grid>

                            {/* Total amount */}
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <TextField
                                    fullWidth
                                    label="Total Expected Amount"
                                    value={formData.total_expected_amount}
                                    InputProps={{ readOnly: true }}
                                />
                            </Grid>

                            {/* Notes */}
                            <Grid size={12}>
                                <TextField
                                    fullWidth
                                    label="Notes"
                                    name="notes"
                                    multiline
                                    rows={3}
                                    value={formData.notes}
                                    onChange={handleMainChange}
                                />
                            </Grid>

                            {/* Schedule */}
                            <Grid size={12}>
                                <Typography variant="h6">Schedule</Typography>
                                <Grid container spacing={2}>
                                    {months.map((month) => (
                                        <Grid size={3} key={month}>
                                            <FormControlLabel
                                                control={
                                                    <Checkbox
                                                        checked={selectedMonths.includes(month)}
                                                        onChange={handleMonthCheckboxChange}
                                                        name={month}
                                                    />
                                                }
                                                label={month}
                                            />
                                            {selectedMonths.includes(month) && (
                                                <TextField
                                                    fullWidth
                                                    type="number"
                                                    placeholder="Value"
                                                    value={
                                                        formData.monthly_schedule.find(
                                                            (m) => m.month_name === month
                                                        )?.planned_value ?? ""
                                                    }
                                                    onChange={(e) =>
                                                        handleMonthlyChange(
                                                            e as React.ChangeEvent<HTMLInputElement>,
                                                            month
                                                        )
                                                    }
                                                />
                                            )}
                                        </Grid>
                                    ))}
                                </Grid>
                            </Grid>
                        </Grid>
                    </form>
                </DialogContent>
                <DialogActions>
                    <Button onClick={onClose}>Cancel</Button>
                    <Button type="submit" onClick={handleSubmit} variant="contained">
                        Create Event
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default NewEventModal;
