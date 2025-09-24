import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import MenuItem from "@mui/material/MenuItem";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";

import Sidebar from "../../layout/Sidebar";
import toast from "react-hot-toast";
import axios from "axios";
import { AUTH_TOKEN_KEY } from "../../constants/storageKeys";

interface MasjidGatheringData {
	masjid_name: string;
	date: string; // Should be date and date picker
	address: string;
	contact_person: string;
	contact: string;
	assigned_to: string;
}

const NewMasjidGathering = () => {
	const navigate = useNavigate();

	const [formData, setFormData] = useState<MasjidGatheringData>({
		masjid_name: "",
		date: "",
		address: "",
		contact_person: "",
		contact: "",
		assigned_to: "",
	});

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const { name, value } = e.target;
		setFormData((prev) => ({ ...prev, [name]: value }));
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		try {
			const token = localStorage.getItem(AUTH_TOKEN_KEY);
			if (!token) {
				localStorage.clear();
				window.location.href = "/";
			}

			const form = new FormData();

			form.append("masjid_name", formData.masjid_name);
			form.append("date", formData.date);
			form.append("address", formData.address);
			form.append("contact_person", formData.contact_person);
			form.append("contact", formData.contact);
			form.append("assigned_to", formData.assigned_to);

			await axios.post(
				`${
					import.meta.env.VITE_API_URL
				}/api/fundraising/gatherings/masjid`,
				form,
				{
					headers: {
						Authorization: `Bearer ${token}`,
					},
				}
			);

			toast.success("Masjid gathering created successfully!");
			navigate("/fundraising/gatherings/masjid");
		} catch (error: any) {
			console.error(error);
			if (error.response?.data) {
				toast.error(`Failed: ${JSON.stringify(error.response.data)}`);
			} else {
				toast.error("Failed to create masjid gathering event.");
			}
		}
	};

	return (
		<Box sx={{ minHeight: "100vh", bgcolor: "#f5f5f5", display: "flex" }}>
			<Sidebar />

			<Box
				sx={{
					position: "fixed",
					top: "50%",
					left: "57%",
					transform: "translate(-50%, -50%)",
					bgcolor: "#f5f5f5",
					width: "83%",
					minHeight: "100vh",
					px: 2,
				}}
			>
				<Typography
					variant="h4"
					gutterBottom
					sx={{ mb: 1, mt: 4, ml: 22, color: "black" }}
				>
					New Masjid Gathering Event
				</Typography>
				<Paper
					elevation={4}
					sx={{ p: 4, borderRadius: 4, width: 800, margin: "auto" }}
				>
					<form onSubmit={handleSubmit}>
						<Grid container spacing={4}>
							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									fullWidth
									label="Masjid Name"
									name="masjid_name"
									value={formData.masjid_name}
									onChange={handleChange}
									required
								/>
							</Grid>

							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									fullWidth
									label="Date"
									name="date"
									value={formData.date}
									onChange={handleChange}
									required
								/>
							</Grid>

							<Grid size={12}>
								<TextField
									fullWidth
									label="Address"
									name="address"
									multiline
									rows={4}
									value={formData.address}
									onChange={handleChange}
									required
								/>
							</Grid>

							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									fullWidth
									label="Contact Person"
									name="contact_person"
									value={formData.contact_person}
									onChange={handleChange}
								/>
							</Grid>

							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									fullWidth
									label="Contact"
									name="contact"
									value={formData.contact}
									onChange={handleChange}
								/>
							</Grid>
							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									select
									fullWidth
									label="Assign To"
									name="assigned_to"
									value={formData.assigned_to}
									onChange={handleChange}
									required
								>
									<MenuItem value="northeast">
										Choose Volunteer
									</MenuItem>
								</TextField>
							</Grid>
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
								Create New Masjid Gathering
							</Button>
						</Grid>
					</form>
				</Paper>
			</Box>
		</Box>
	);
};

export default NewMasjidGathering;
