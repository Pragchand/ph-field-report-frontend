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

interface OrphanageData {
	sponsor_name: string;
	sponsor_type: string;
	phone_number: string;
	email_address: string;
	amount: string;
	payment_type: string;
	payment_frequency: string;
}

const NewOrphanage = () => {
	const navigate = useNavigate();

	const [formData, setFormData] = useState<OrphanageData>({
		sponsor_name: "",
		sponsor_type: "",
		phone_number: "",
		email_address: "",
		amount: "",
		payment_type: "",
		payment_frequency: "",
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

			form.append("masjid_name", formData.sponsor_name);
			form.append("date", formData.sponsor_type);
			form.append("contact_person", formData.phone_number);
			form.append("contact", formData.email_address);
			form.append("assigned_to", formData.amount);
			form.append("assigned_to", formData.payment_type);
			form.append("assigned_to", formData.payment_frequency);

			await axios.post(
				`${import.meta.env.VITE_API_URL}/api/fundraising/orphanage`,
				form,
				{
					headers: {
						Authorization: `Bearer ${token}`,
					},
				}
			);

			toast.success("Orphanage created successfully!");
			navigate("/fundraising/orphanage");
		} catch (error: any) {
			console.error(error);
			if (error.response?.data) {
				toast.error(`Failed: ${JSON.stringify(error.response.data)}`);
			} else {
				toast.error("Failed to create orphanage record.");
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
					New Orphanage Record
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
									label="Email Address"
									name="email_address"
									value={formData.email_address}
									onChange={handleChange}
								/>
							</Grid>

							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									fullWidth
									label="Phone Number"
									name="phone_number"
									value={formData.phone_number}
									onChange={handleChange}
								/>
							</Grid>

							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									fullWidth
									label="Amount"
									name="amount"
									value={formData.amount}
									onChange={handleChange}
								/>
							</Grid>

							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									select
									fullWidth
									label="Payment Type"
									name="payment_type"
									value={formData.payment_type}
									onChange={handleChange}
									required
								>
									<MenuItem value="1">Cash</MenuItem>
									<MenuItem value="2">Credit Card</MenuItem>
									<MenuItem value="3">Cheque</MenuItem>
								</TextField>
							</Grid>

							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									select
									fullWidth
									label="Payment Frequency"
									name="payment_frequency"
									value={formData.payment_frequency}
									onChange={handleChange}
									required
								>
									<MenuItem value="1">Monthly</MenuItem>
									<MenuItem value="2">Quarterly</MenuItem>
									<MenuItem value="3">Yearly</MenuItem>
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
								Create Orphanage Record
							</Button>
						</Grid>
					</form>
				</Paper>
			</Box>
		</Box>
	);
};

export default NewOrphanage;
