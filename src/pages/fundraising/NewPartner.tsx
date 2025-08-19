import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Box, TextField, Grid, Paper, Button, Typography, MenuItem } from "@mui/material";
import Sidebar from "../../layout/Sidebar";
import toast from "react-hot-toast";
import axios from "axios";
import { AUTH_TOKEN_KEY } from "../../constants/storageKeys";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { format } from "date-fns";

interface PartnerData {
	partner_name: string;
	project_type: string;
	amount: string;
	paid: string; // Boolean better
	date: string; // Date picker here
}

const NewPartner = () => {
	const navigate = useNavigate();

	const [formData, setFormData] = useState<PartnerData>({
		partner_name: "",
		project_type: "",
		amount: "",
		paid: "",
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

			form.append("partner_name", formData.partner_name);
			form.append("project_type", formData.project_type);
			form.append("amount", formData.amount);
			form.append("paid", formData.paid);
			form.append("date", formData.date);

			await axios.post(
				`${import.meta.env.VITE_API_URL}/api/partners`,
				form,
				{
					headers: {
						"Content-Type": "application/json",
						Authorization: `Bearer ${token}`,
					},
				}
			);

			toast.success("Partner created successfully!");
			navigate("/fundraising/partners");
		} catch (error: any) {
			console.error(error);
			if (error.response?.data) {
				toast.error(`Failed: ${JSON.stringify(error.response.data)}`);
			} else {
				toast.error("Failed to create partner.");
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
					New Partner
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
									label="Partner Name"
									name="partner_name"
									value={formData.partner_name}
									onChange={handleChange}
									required
								/>
							</Grid>

							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									select
									fullWidth
									label="Project Type"
									name="project_type"
									value={formData.project_type}
									onChange={handleChange}
									required
								>
									<MenuItem value={1}>Project Type 1</MenuItem>
									<MenuItem value={2}>Project Type 2</MenuItem>
									<MenuItem value={3}>Project Type 3</MenuItem>
								</TextField>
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
									fullWidth
									label="Paid"
									name="paid"
									value={formData.paid}
									onChange={handleChange}
								/>
							</Grid>

							<Grid size={{ xs: 12, sm: 6 }}>
								<DatePicker
									label="Date"
									value={
										formData.date
											? new Date(formData.date)
											: null
									}
									onChange={(newValue) =>
										setFormData((prev) => ({
											...prev,
											date: newValue
												? format(newValue, "yyyy-MM-dd")
												: "",
										}))
									}
									slotProps={{
										textField: {
											fullWidth: true,
											required: true,
										},
									}}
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
								Create Partner
							</Button>
						</Grid>
					</form>
				</Paper>
			</Box>
		</Box>
	);
};

export default NewPartner;
