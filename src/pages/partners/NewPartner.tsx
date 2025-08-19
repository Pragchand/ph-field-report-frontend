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

interface PartnerFormData {
	name: string;
	email: string;
	phone: string;
	organization: string;
	region: string;
	city: string;
	country: string;
}

const Partner = () => {
	const navigate = useNavigate();
	const [formData, setFormData] = useState<PartnerFormData>({
		name: "",
		email: "",
		phone: "",
		organization: "",
		region: "",
		city: "",
		country: "",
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
			form.append("name", formData.name);
			form.append("email", formData.email);
			form.append("phone", formData.phone);
			form.append("organization", formData.organization);
			form.append("region", formData.region);
			form.append("city", formData.city);

			const fileInput = document.querySelector<HTMLInputElement>(
				'input[name="attachment"]'
			);
			if (fileInput?.files?.[0]) {
				form.append("attachment", fileInput.files[0]);
			}

			await axios.post(
				`${import.meta.env.VITE_API_URL}/api/partners`,
				form,
				{
					headers: {
						Authorization: `Bearer ${token}`,
						"Content-Type": "multipart/form-data",
					},
				}
			);

			toast.success("Partners added successfully!");
			navigate("/partners");
		} catch (error: any) {
			console.error(error);
			if (error.response?.data) {
				toast.error(`Failed: ${JSON.stringify(error.response.data)}`);
			} else {
				toast.error("Failed to add user.");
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
					left: "260px",
					right: 0,
					minHeight: "100vh",
				}}
			>
				<Typography
					variant="h4"
					gutterBottom
					sx={{ mb: 1, mt: 4, ml: 22, color: "black" }}
				>
					New Partner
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
					<form onSubmit={handleSubmit}>
						<Grid container spacing={3}>
							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									fullWidth
									label="Name"
									name="name"
									value={formData.name}
									onChange={handleChange}
									required
								/>
							</Grid>

							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									fullWidth
									label="Email"
									name="email"
									value={formData.email}
									onChange={handleChange}
									required
								/>
							</Grid>

							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									fullWidth
									label="Phone"
									name="phone"
									value={formData.phone}
									onChange={handleChange}
									required
								/>
							</Grid>

							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									fullWidth
									label="organization"
									name="organization"
									value={formData.organization}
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
									<MenuItem value="north">North</MenuItem>
									<MenuItem value="south">South</MenuItem>
									<MenuItem value="east">East</MenuItem>
									<MenuItem value="west">West</MenuItem>
								</TextField>
							</Grid>
							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									select
									fullWidth
									label="City"
									name="city"
									value={formData.city}
									onChange={handleChange}
									required
								>
									<MenuItem value="new-york">
										New York
									</MenuItem>
									<MenuItem value="Los Angeles">
										Los Angeles
									</MenuItem>
									<MenuItem value="Chicago">Chicago</MenuItem>
									<MenuItem value="Houston">Houston</MenuItem>
									<MenuItem value="Other">Other</MenuItem>
								</TextField>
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
								Add Partner
							</Button>
						</Grid>
					</form>
				</Paper>
			</Box>
		</Box>
	);
};

export default Partner;
