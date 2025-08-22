import { useState, useEffect  } from "react";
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

interface UserFormData {
	name: string;
	email: string;
	role: string;
	managerId: string;
	phone_number: string;
	password: string;
	description: string;
	address: string;
	region: string;
	state: string;
	city: string;
	area: string;
	avatar_url: string;
}

const NewUser = () => {
	const navigate = useNavigate();
	const [managers, setManagers] = useState<any[]>([]);
	const [states, setStates] = useState<any[]>([]);

	useEffect(() => {
	const fetchData  = async () => {
		try {
		const token = localStorage.getItem(AUTH_TOKEN_KEY);
		const response = await axios.get(
			`${import.meta.env.VITE_API_URL}/api/users`,
			{
			headers: {
				Authorization: `Bearer ${token}`,
			},
			}
		);
		const onlyManagers = response.data.filter((user: any) => user.role === "manager");
		setManagers(onlyManagers);
		
		const statesResponse = await axios.get(
			`${import.meta.env.VITE_API_URL}/api/states/list`,
			{
			headers: { Authorization: `Bearer ${token}` },
			}
		);
		setStates(statesResponse.data);

		} catch (error) {
		console.error("Failed to fetch managers", error);
		}
	};

	fetchData ();
	}, []);

	const [formData, setFormData] = useState<UserFormData>({
		name: "John Doee",
		email: "john.doe@example.com",
		role: "",
		managerId: "",
		phone_number: "+1 555-123-4568",
		password: "123456",
		description: "Handles assigned tasks and project work.",
		address: "790 Employee Blvd",
		region: "",
		state: "",
		city: "Huntsville",
		area: "Manhattan",
		avatar_url: "",
	});

	const handleChange = (
		e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | { name?: string; value: unknown }>
	) => {
		const { name, value } = e.target;
		if (!name) return;

		setFormData((prev) => ({
			...prev,
			[name]: name === "state" ? Number(value) : value as string,
		}));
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
			// console.log("➡️ Raw formData (state se):", formData);
			const token = localStorage.getItem(AUTH_TOKEN_KEY);
			if (!token) {
				toast.error("Token not found.");
				return;
			}

			const form = new FormData();
			form.append("name", formData.name);
			form.append("email", formData.email);
			form.append("role", formData.role);
			form.append("manager_id", String(formData.managerId));
			form.append("password", formData.password);
			form.append("description", formData.description);
			form.append("phone_number", formData.phone_number || "");
			form.append("address", formData.address);
			form.append("region", formData.region);
			form.append("state", String(formData.state));
			form.append("city", formData.city);
			form.append("area", formData.area);

			const fileInput = document.querySelector<HTMLInputElement>(
				'input[name="profile"]'
			);
			if (fileInput?.files?.[0]) {
				form.append("avatar_url", fileInput.files[0]);
			}
			for (const pair of form.entries()) {
				console.log(pair[0], ":", pair[1]);
				}
			await axios.post(
				`${import.meta.env.VITE_API_URL}/api/users/add`,
				form,
				{
					headers: {
						Authorization: `Bearer ${token}`,
						"Content-Type": "multipart/form-data",
					},
				}
			);

			toast.success("User added successfully!");
			navigate("/admin/users");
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
					position: "absolute",
					top: 0,
					right: 0,
					left: "260px",
					minHeight: "100vh",
					p: 2,
				}}
			>
				<Typography variant="h4" gutterBottom sx={{ mb: 2, mt: 4 }}>
					New User
				</Typography>
				<Paper
					elevation={4}
					sx={{
						p: 4,
						borderRadius: 4,
						maxWidth: 800,
						m: 4,
					}}
				>
					<form onSubmit={handleSubmit}>
						<Grid container spacing={4}>
							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									fullWidth
									label="Full Name"
									name="name"
									value={formData.name}
									onChange={handleChange}
									required
								/>
							</Grid>

							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									fullWidth
									label="Email Address"
									name="email"
									value={formData.email}
									onChange={handleChange}
									required
									type="email"
								/>
							</Grid>

							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									select
									fullWidth
									label="Role"
									name="role"
									value={formData.role}
									onChange={handleChange}
									required
								>
									<MenuItem value="admin">Admin</MenuItem>
									<MenuItem value="manager">Manager</MenuItem>
									<MenuItem value="employee">
										Employee
									</MenuItem>
									<MenuItem value="volunteer">
										Volunteer
									</MenuItem>
								</TextField>
							</Grid>
							{(formData.role === "employee" || formData.role === "volunteer") && (
							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
								select
								fullWidth
								label="Manager"
								name="managerId"
								value={(formData as any).managerId || ""}
								onChange={handleChange}
								required
								>
								{managers.map((manager) => (
									<MenuItem key={manager.id} value={manager.id}>
									{manager.name}
									</MenuItem>
								))}
								</TextField>
							</Grid>
							)}
							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									fullWidth
									label="Phone Number"
									name="phone_number"
									value={formData.phone_number}
									onChange={handleChange}
								/>
							</Grid>

							<Grid size={12}>
								<TextField
									fullWidth
									label="Description"
									name="description"
									multiline
									rows={4}
									value={formData.description}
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
									select
									fullWidth
									label="Region"
									name="region"
									value={formData.region}
									onChange={handleChange}
									required
								>
									<MenuItem value="northeast">
										Northeast
									</MenuItem>
									<MenuItem value="midwest">Midwest</MenuItem>
									<MenuItem value="south">South</MenuItem>
									<MenuItem value="west">West</MenuItem>
								</TextField>
							</Grid>
							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									select
									fullWidth
									label="State"
									name="state"
									value={formData.state}
									onChange={handleChange}
									required
								>
									<MenuItem value="">Select State</MenuItem>
									{states.map((state) => (
									<MenuItem key={state.id} value={state.state_id} sx={{ color: "black" }}>
										{state.state_name}
									</MenuItem>
									))}
								</TextField>
							</Grid>
							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									fullWidth
									label="City"
									name="city"
									value={formData.city}
									onChange={handleChange}
									required
								/>
							</Grid>
							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									fullWidth
									label="Area"
									name="area"
									value={formData.area}
									onChange={handleChange}
								/>
							</Grid>
							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									fullWidth
									label="Password"
									name="password"
									type="password"
									value={formData.password}
									onChange={handleChange}
									required
									helperText="For now, default password is: 123456"
								/>
							</Grid>
							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									fullWidth
									name="profile"
									type="file"
									onChange={handleFileChange}
								/>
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
								Add User
							</Button>
						</Grid>
					</form>
				</Paper>
			</Box>
		</Box>
	);
};

export default NewUser;
