import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import OutlinedInput from "@mui/material/OutlinedInput";
import Chip from "@mui/material/Chip";
import InputLabel from "@mui/material/InputLabel";
import FormControl from "@mui/material/FormControl";
import Sidebar from "../../layout/Sidebar";
import toast from "react-hot-toast";
import axios from "axios";
import { AUTH_TOKEN_KEY } from "../../constants/storageKeys";

interface Individual {
	id: number;
	individual_name: string;
}

interface Imam {
	id: number;
	imam_name: string;
}

interface MemberOption {
	id: number;
	name: string;
	type: "Individual" | "Imam";
}

interface GroupMemberData {
	group_name: string;
	members: Pick<MemberOption, "id" | "type">[];
}

const NewGroup = () => {
	const navigate = useNavigate();

	const [formData, setFormData] = useState<GroupMemberData>({
		group_name: "",
		members: [],
	});
	const [individuals, setIndividuals] = useState<Individual[]>([]);
	const [imams, setImams] = useState<Imam[]>([]);

	useEffect(() => {
		const fetchData = async () => {
			try {
				const token = localStorage.getItem(AUTH_TOKEN_KEY);
				if (!token) {
					localStorage.clear();
					window.location.href = "/";
					return;
				}

				const individualsResponse = await axios.get(
					`${import.meta.env.VITE_API_URL}/api/individuals`,
					{ headers: { Authorization: `Bearer ${token}` } }
				);
				setIndividuals(individualsResponse.data);

				const imamsResponse = await axios.get(
					`${import.meta.env.VITE_API_URL}/api/imams`,
					{ headers: { Authorization: `Bearer ${token}` } }
				);
				setImams(imamsResponse.data);
			} catch (error) {
				console.error("Failed to fetch data:", error);
				toast.error("Failed to load individuals and imams.");
			}
		};

		fetchData();
	}, []);

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const { name, value } = e.target;
		setFormData((prev) => ({ ...prev, [name]: value }));
	};

	const handleMembersChange = (e: any) => {
		// const selectedMemberIds = e.target.value;
		const selectedMemberIds: number[] = e.target.value;
		const selectedMembers = selectedMemberIds
			.map((id) => {
				const member = allMembers.find((m) => m.id === id);
				return member
					? {
							id: member.id,
							type: member.type,
					  }
					: null;
			})
			.filter((m): m is Pick<MemberOption, "id" | "type"> => m !== null);

		setFormData((prev) => ({
			...prev,
			members: selectedMembers,
		}));
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		try {
			const token = localStorage.getItem(AUTH_TOKEN_KEY);
			if (!token) {
				localStorage.clear();
				window.location.href = "/";
				return;
			}

			await axios.post(
				`${import.meta.env.VITE_API_URL}/api/groups`,
				formData,
				{
					headers: {
						"Content-Type": "application/json",
						Authorization: `Bearer ${token}`,
					},
				}
			);

			toast.success("Group created successfully!");
			navigate("/groups");
		} catch (error: any) {
			console.error(error);
			if (error.response?.data) {
				toast.error(`Failed: ${JSON.stringify(error.response.data)}`);
			} else {
				toast.error("Failed to create a group.");
			}
		}
	};

	const allMembers: MemberOption[] = [
		...individuals.map(
			(ind): MemberOption => ({
				id: ind.id,
				name: ind.individual_name,
				type: "Individual",
			})
		),
		...imams.map(
			(imam): MemberOption => ({
				id: imam.id,
				name: imam.imam_name,
				type: "Imam",
			})
		),
	];

	const getMemberNameById = (id: number) => {
		const member = allMembers.find((m) => m.id === id);
		return member ? member.name : "";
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
					New Group
				</Typography>
				<Paper
					elevation={4}
					sx={{ p: 4, borderRadius: 4, width: 800, m: 4 }}
				>
					<form onSubmit={handleSubmit}>
						<Grid container spacing={4}>
							<Grid size={12}>
								<TextField
									fullWidth
									label="Group Name"
									name="group_name"
									value={formData.group_name}
									onChange={handleChange}
									required
								/>
							</Grid>
							<Grid size={12}>
								<FormControl fullWidth>
									<InputLabel id="members-label">
										Group Members
									</InputLabel>
									<Select
										labelId="members-label"
										id="members-select"
										multiple
										value={formData.members.map(
											(m) => m.id
										)}
										onChange={handleMembersChange}
										input={
											<OutlinedInput label="Group Members" />
										}
										renderValue={(selectedIds) => (
											<Box
												sx={{
													display: "flex",
													flexWrap: "wrap",
													gap: 0.5,
												}}
											>
												{selectedIds.map(
													(id: number) => (
														<Chip
															key={id}
															label={getMemberNameById(
																id
															)}
														/>
													)
												)}
											</Box>
										)}
									>
										{allMembers.map((member) => (
											<MenuItem
												key={member.id}
												value={member.id}
											>
												{`${member.name} (${member.type})`}
											</MenuItem>
										))}
									</Select>
								</FormControl>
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
								Create Group
							</Button>
						</Grid>
					</form>
				</Paper>
			</Box>
		</Box>
	);
};

export default NewGroup;
