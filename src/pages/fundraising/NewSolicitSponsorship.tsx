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

interface SolicitSponsorshipData {
	sponsor_name: string;
	sponsor_type: string;
	project_type: string;
	event_title: string;
	date: string; // Date picker here
}

const NewSolicitSponsorship = () => {
	const navigate = useNavigate();

	const [formData, setFormData] = useState<SolicitSponsorshipData>({
		sponsor_name: "",
		sponsor_type: "",
		project_type: "",
		event_title: "",
		date: "",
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

			form.append("sponsor_name", formData.sponsor_name);
			form.append("sponsor_type", formData.sponsor_type);
			form.append("project_type", formData.project_type);
			form.append("event_title", formData.event_title);
			form.append("date", formData.date);

			await axios.post(
				`${import.meta.env.VITE_API_URL}/api/fundraising/solicit`,
				form,
				{
					headers: {
						Authorization: `Bearer ${token}`,
					},
				}
			);

			toast.success("Solicit Sponsorship record created successfully!");
			navigate("/fundraising/solicit");
		} catch (error: any) {
			console.error(error);
			if (error.response?.data) {
				toast.error(`Failed: ${JSON.stringify(error.response.data)}`);
			} else {
				toast.error("Failed to create solicit sponsorship record.");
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
					New Solicit Sponsorship Record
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
									label="Sponsor Name"
									name="sponsor_name"
									value={formData.sponsor_name}
									onChange={handleChange}
									required
								/>
							</Grid>

							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									select
									fullWidth
									label="Sponsor Type"
									name="sponsor_type"
									value={formData.sponsor_type}
									onChange={handleChange}
									required
								>
									<MenuItem value="1">General</MenuItem>
									<MenuItem value="2">One On One</MenuItem>
								</TextField>
							</Grid>

							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									fullWidth
									label="Project Type"
									name="project_type"
									value={formData.project_type}
									onChange={handleChange}
									required
								/>
							</Grid>

							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									fullWidth
									label="Event Title"
									name="event_title"
									value={formData.event_title}
									onChange={handleChange}
								/>
							</Grid>

							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									fullWidth
									label="Date"
									name="date"
									value={formData.date}
									onChange={handleChange}
								/>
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
								Create Solicit Sponsorship Record
							</Button>
						</Grid>
					</form>
				</Paper>
			</Box>
		</Box>
	);
};

export default NewSolicitSponsorship;
