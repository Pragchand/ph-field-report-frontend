import { useState } from "react";
import { useNavigate } from "react-router-dom";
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

interface GroupData {
	individual_name: string;
	email_address: string;
	phone_number: string;
	region: string;
}

const NewIndividual = () => {
	const navigate = useNavigate();

	const [formData, setFormData] = useState<GroupData>({
		individual_name: "",
		email_address: "",
		phone_number: "",
		region: "",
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

			form.append("individual_name", formData.individual_name);
			form.append("email_address", formData.email_address);
			form.append("phone_number", formData.phone_number);
			form.append("region", formData.region);

			await axios.post(
				`${import.meta.env.VITE_API_URL}/api/individuals`,
				form,
				{
					headers: {
						"Content-Type": "application/json",
						Authorization: `Bearer ${token}`,
					},
				}
			);

			toast.success("Individual created successfully!");
			navigate("/reachouts/individuals");
		} catch (error: any) {
			console.error(error);
			if (error.response?.data) {
				toast.error(`Failed: ${JSON.stringify(error.response.data)}`);
			} else {
				toast.error("Failed to create an individual.");
			}
		}
	};

	return (
		<Box sx={{ minHeight: "100vh", bgcolor: "#f5f5f5", display: "flex" }}>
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
					New Individual
				</Typography>
				<Paper
					elevation={4}
					sx={{ p: 4, borderRadius: 4, width: 800, m: 4 }}
				>
					<form onSubmit={handleSubmit}>
						<Grid container spacing={4}>
							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									fullWidth
									label="Individual Name"
									name="individual_name"
									value={formData.individual_name}
									onChange={handleChange}
									required
								/>
							</Grid>

							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									fullWidth
									label="Email Address"
									name="email_address"
									value={formData.email_address}
									onChange={handleChange}
									required
								/>
							</Grid>
							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									fullWidth
									label="Phone Number"
									name="phone_number"
									value={formData.phone_number}
									onChange={handleChange}
									required
								/>
							</Grid>

							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									select
									fullWidth
									label="Region"
									name="region"
									value={formData.region}
									onChange={handleChange}
									required
								>
									<MenuItem value={1}>Region 1</MenuItem>
									<MenuItem value={2}>Region 2</MenuItem>
									<MenuItem value={3}>Region 3</MenuItem>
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
								Create Individual
							</Button>
						</Grid>
					</form>
				</Paper>
			</Box>
		</Box>
	);
};

export default NewIndividual;
