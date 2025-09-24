import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/auth/Login";
import AdminAddUsers from "./pages/admin/NewUser";
import ManagerUsers from "./pages/manager/Users";
import EmployeeUsers from "./pages/employee/Users";
import Dinners from "./pages/fundraising/Dinners";
import Emergency from "./pages/fundraising/Emergency";
import SmallGatherings from "./pages/fundraising/SmallGatherings";
import MasjidGatherings from "./pages/fundraising/MasjidGatherings";
import SpecialProjects from "./pages/fundraising/SpecialProjects";
import DonationBoxes from "./pages/fundraising/DonationBoxes";
import Orphanage from "./pages/fundraising/Orphanage";
import Solicit from "./pages/fundraising/Solicit";
import PartnersReachout from "./pages/reachouts/PartnersReachout";
import SistersReachout from "./pages/reachouts/SistersReachout";
import ImamsReachout from "./pages/reachouts/ImamsReachout";
import IndividualsReachout from "./pages/reachouts/IndividualsReachout";
import GroupsReachout from "./pages/reachouts/GroupsReachout";
import VolunteersReachout from "./pages/reachouts/VolunteersReachout";
import Workshops from "./pages/meetings/Workshops";
import IndividualsMeeting from "./pages/meetings/IndividualsMeeting";
import GroupsMeeting from "./pages/meetings/GroupsMeeting";
import VolunteersMeeting from "./pages/meetings/VolunteersMeeting";
import PartnersMeeting from "./pages/meetings/PartnersMeeting";
import ImamsMeeting from "./pages/meetings/ImamsMeeting";
import NewImamMeeting from "./pages/meetings/NewImamMeeting";
import ImamMeetingEmp from "./pages/meetings/ImamMeetingEmp";
import NewPartnerMeeting from "./pages/meetings/NewPartnerMeeting";
import PartnerMeetingEmp from "./pages/meetings/PartnerMeetingEpm";
import RamadanFriday from "./pages/ramadan/RamadanFriday";
import RamadanOthers from "./pages/ramadan/RamadanOthers";
import QuranNight from "./pages/ramadan/QuranNight";
import Taraweeh from "./pages/ramadan/Taraweeh";
import IftarFundraising from "./pages/ramadan/IftarFundraising";
import Sermons from "./pages/sermons/Sermons";
import NewSermon from "./pages/sermons/NewSermon";
import OnlineDonations from "./pages/online-fundraising/OnlineDonations";
import NewOnlineDonations from "./pages/online-fundraising/NewOnlineDonations";
import OnlineInfluencers from "./pages/online-fundraising/OnlineInfluencers";
import NewOnlineInfluencers from "./pages/online-fundraising/NewOnlineInfluencers";
import Users from "./pages/admin/Users";
import NewUser from "./pages/admin/NewUser";
import EmployeeFeedbackList from "./pages/admin/EmployeFeedbackList";
import Roles from "./pages/admin/Roles";
import WorkshopTraining from "./pages/admin/WorkshopTraining";
import Donors from "./pages/donors/Donors";
import NewDonor from "./pages/donors/NewDonor";
import EditDonor from "./pages/donors/EditDonor";
import Cities from "./pages/admin/Cities";
import Regions from "./pages/admin/Regions";
// import NewRegion from "./pages/admin/NewRegion";
// import Masajid from "./pages/masajid/Masajid";
import NewMasjid from "./pages/masajid/NewMasjid";
import Orphanages from "./pages/orphanages/Orphanages";
import NewGroup from "./pages/groups/NewGroup";
import Groups from "./pages/groups/Groups";
import Imams from "./pages/imams/Imams";
import NewImam from "./pages/imams/NewImam";
import ImamDetail from "./pages/imams/ImamDetail"
import Individuals from "./pages/Individuals/Individuals";
import NewIndividual from "./pages/Individuals/NewIndividual";
import Teams from "./pages/teams/Teams";
import NewTeam from "./pages/teams/NewTeam";
import NotFound from "./pages/OtherPages/NotFound";
import ProtectedRoute from "./components/common/ProtectedRoute";
import PublicRoute from "./components/common/PublicRoute";
import NewDinner from "./pages/fundraising/NewDinner";
import NewEmergency from "./pages/fundraising/NewEmergency";
import SistersFundraising from "./pages/fundraising/SistersFundraising";
import NewSistersFundraising from "./pages/fundraising/NewSistersFundraising";
import NewSmallGathering from "./pages/fundraising/NewSmallGathering";
import NewMasjidGathering from "./pages/fundraising/NewMasjidGathering";
import NewDonationBox from "./pages/fundraising/NewDonationBox";
import NewOrphanage from "./pages/fundraising/NewOrphanage";
import NewSolicitSponsorship from "./pages/fundraising/NewSolicitSponsorship";
import Layout from "./layout/Layout";
import Partners from "./pages/partners/Partners";
import NewPartner from "./pages/partners/NewPartner";
import Leaves from "./pages/leaves/Leaves";
import NewLeave from "./pages/leaves/NewLeave";
// import NewEvent from "./pages/fundraising/NewEvent";
import EditUser from "./pages/admin/EditUser";
import EventDetails from "./pages/fundraising/EventDetails";
// import EmployeeEvents from "./pages/fundraising/EmployeeEvents";
// import JummahPrayer from "./pages/leaves/Leaves";
import Masajids from "./pages/masajid/Masajid";
import JummahPrayer from "./pages/masajid/JummahPrayer";
import ZakahSadaqah from "./pages/masajid/ZakahSadaqah"
import ZakatulFitr from "./pages/masajid/ZakatulFitr";
import Reachouts from "./pages/planning/Reachouts";
import Professions  from "./pages/admin/Professions";
import EmpDinners from "./pages/fundraising/employee/EmpDinners";
import EmpEmergency from "./pages/fundraising/employee/EmpEmergency";
import EmpSistersFundraising from "./pages/fundraising/employee/EmpSistersFundraising";
import EmpSpecialProjects from "./pages/fundraising/employee/EmpSpecialProjects";
import EmpSmallGatherings from "./pages/fundraising/employee/EmpSmallGatherings";

export default function App() {
	return (
		<>
			<Router>
				<Routes>
					{/* <Route index path="/dashboard" element={<Dashboard />} /> */}
					<Route
						path="/"
						element={
							<PublicRoute>
								<Login />
							</PublicRoute>
						}
					/>
					<Route element={<Layout />}>
					<Route
						path="/dashboard"
						element={
							<ProtectedRoute>
								<Dashboard />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/admin/users"
						element={
							<ProtectedRoute allowedRoles={["admin"]}>
								<Users />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/professions"
						element={
							<ProtectedRoute allowedRoles={["admin", "manager"]}>
								<Professions />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/employee-feedbacks"
						element={
							<ProtectedRoute allowedRoles={["admin", "manager"]}>
								<EmployeeFeedbackList />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/admin/add-user"
						element={
							<ProtectedRoute allowedRoles={["admin"]}>
								<AdminAddUsers />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/manager/users"
						element={
							<ProtectedRoute>
								<ManagerUsers />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/employee/users"
						element={
							<ProtectedRoute>
								<EmployeeUsers />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/roles"
						element={
							<ProtectedRoute>
								<Roles />
							</ProtectedRoute>
						}
					/>

					{/* Fundraising Section Start */}
					{/* <Route
						path="/fundraising/events/new"
						element={
							<ProtectedRoute allowedRoles={["manager"]}>
								<NewEvent />
							</ProtectedRoute>
						}
					/> */}
					<Route
						path="/fundraising/events/:event_type_slug/:eventId"
						element={
							<ProtectedRoute>
								<EventDetails />
							</ProtectedRoute>
						}
					/>
					{/* <Route
						path="/my-events"
						element={
							<ProtectedRoute
								allowedRoles={["employee", "volunteer"]}
							>
								<EmployeeEvents />
							</ProtectedRoute>
						}
					/> */}
					{/* Employee Fundraising Events Section Start */}
					<Route
						path="/employee/fundraising/events/fundraising-dinner"
						element={
							<ProtectedRoute>
								<EmpDinners />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/employee/fundraising/events/emergency-fundraising"
						element={
							<ProtectedRoute>
								<EmpEmergency />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/employee/fundraising/events/sisters-fundraising"
						element={
							<ProtectedRoute>
								<EmpSistersFundraising />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/employee/fundraising/special-projects"
						element={
							<ProtectedRoute>
								<EmpSpecialProjects />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/employee/fundraising/events/small-gathering"
						element={
							<ProtectedRoute>
								<EmpSmallGatherings />
							</ProtectedRoute>
						}
					/>
					{/* Employee Fundraising Events Section End */}
					<Route
						path="/fundraising/events/fundraising-dinner"
						element={
							<ProtectedRoute>
								<Dinners />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/fundraising/dinners/new"
						element={
							<ProtectedRoute>
								<NewDinner />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/fundraising/events/emergency-fundraising"
						element={
							<ProtectedRoute>
								<Emergency />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/fundraising/emergency/new"
						element={
							<ProtectedRoute>
								<NewEmergency />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/fundraising/events/sisters-fundraising"
						element={
							<ProtectedRoute>
								<SistersFundraising />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/fundraising/sisters/new"
						element={
							<ProtectedRoute>
								<NewSistersFundraising />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/fundraising/special-projects"
						element={
							<ProtectedRoute>
								<SpecialProjects />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/fundraising/events/small-gathering"
						element={
							<ProtectedRoute>
								<SmallGatherings />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/fundraising/gatherings/small/new"
						element={
							<ProtectedRoute>
								<NewSmallGathering />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/fundraising/events/masjid-gathering"
						element={
							<ProtectedRoute>
								<MasjidGatherings />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/fundraising/gatherings/masjid/new"
						element={
							<ProtectedRoute>
								<NewMasjidGathering />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/fundraising/events/donation-box"
						element={
							<ProtectedRoute>
								<DonationBoxes />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/fundraising/donations/boxes/new"
						element={
							<ProtectedRoute>
								<NewDonationBox />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/fundraising/events/orphans-sponsorship"
						element={
							<ProtectedRoute>
								<Orphanage />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/fundraising/orphanage/new"
						element={
							<ProtectedRoute>
								<NewOrphanage />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/fundraising/events/solicit-sponsorship"
						element={
							<ProtectedRoute>
								<Solicit />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/fundraising/solicit/new"
						element={
							<ProtectedRoute>
								<NewSolicitSponsorship />
							</ProtectedRoute>
						}
					/>
					{/* Fundraising Section End */}

					{/* Reachouts Section Start */}
					<Route
						path="/reachout/imams"
						element={
							<ProtectedRoute>
								<ImamsReachout />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/reachout/partners"
						element={
							<ProtectedRoute>
								<PartnersReachout />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/reachout/volunteers"
						element={
							<ProtectedRoute>
								<VolunteersReachout />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/reachout/groups"
						element={
							<ProtectedRoute>
								<GroupsReachout />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/reachout/individuals"
						element={
							<ProtectedRoute>
								<IndividualsReachout />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/reachout/sisters"
						element={
							<ProtectedRoute>
								<SistersReachout />
							</ProtectedRoute>
						}
					/>
					{/* Reachouts Section End */}

					{/* Meetings Section Start */}
					<Route
						path="/meetings/imams"
						element={
							<ProtectedRoute>
								<ImamsMeeting />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/meetings/new/imam"
						element={
							<ProtectedRoute>
								<NewImamMeeting />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/meetings/imams/employee"
						element={
							<ProtectedRoute>
								<ImamMeetingEmp />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/meetings/partners"
						element={
							<ProtectedRoute>
								<PartnersMeeting />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/meetings/new/partner"
						element={
							<ProtectedRoute>
								<NewPartnerMeeting />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/meetings/partners/employee"
						element={
							<ProtectedRoute>
								<PartnerMeetingEmp />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/meetings/volunteers"
						element={
							<ProtectedRoute>
								<VolunteersMeeting />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/meetings/groups"
						element={
							<ProtectedRoute>
								<GroupsMeeting />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/meetings/individuals"
						element={
							<ProtectedRoute>
								<IndividualsMeeting />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/meetings/workshops"
						element={
							<ProtectedRoute>
								<Workshops />
							</ProtectedRoute>
						}
					/>
					{/* Meetings Section End */}

					{/* Ramadan Section Start */}
					<Route
						path="/ramadan/ramadan-friday"
						element={
							<ProtectedRoute>
								<RamadanFriday />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/ramadan/iftar-fundraising"
						element={
							<ProtectedRoute>
								<IftarFundraising />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/ramadan/taraweeh"
						element={
							<ProtectedRoute>
								<Taraweeh />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/ramadan/quran-night"
						element={
							<ProtectedRoute>
								<QuranNight />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/ramadan/others"
						element={
							<ProtectedRoute>
								<RamadanOthers />
							</ProtectedRoute>
						}
					/>
					{/* Ramadan Section End */}

					<Route
						path="/sermons"
						element={
							<ProtectedRoute>
								<Sermons />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/sermons/new"
						element={
							<ProtectedRoute>
								<NewSermon />
							</ProtectedRoute>
						}
					/>

					{/* Online Fundraising Section Start */}
					<Route
						path="/fundraising/online/donations"
						element={
							<ProtectedRoute>
								<OnlineDonations />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/fundraising/online/donations/new"
						element={
							<ProtectedRoute>
								<NewOnlineDonations />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/fundraising/online/influencers"
						element={
							<ProtectedRoute>
								<OnlineInfluencers />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/fundraising/online/influencers/new"
						element={
							<ProtectedRoute>
								<NewOnlineInfluencers />
							</ProtectedRoute>
						}
					/>
					{/* Online Fundraising Section End */}

					{/* Planning Section Start */}
					<Route
						path="/planning/reachouts"
						element={
							<ProtectedRoute>
								<Reachouts />
							</ProtectedRoute>
						}
					/>
					{/* Planning Section End */}

					{/* Users Section Start */}
					<Route
						path="/users"
						element={
							<ProtectedRoute allowedRoles={["admin"]}>
								<Users />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/users/new"
						element={
							<ProtectedRoute>
								<NewUser />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/users/edit/:id"
						element={<EditUser />}
					/>
					<Route
						path="/users/workshop/training"
						element={
							<ProtectedRoute>
								<WorkshopTraining />
							</ProtectedRoute>
						}
					/>
					{/* Users Section End */}

					{/* Donors Section Start */}
					<Route
						path="/donors"
						element={
							<ProtectedRoute>
								<Donors />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/donors/new"
						element={
							<ProtectedRoute>
								<NewDonor />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/donors/:donorId/edit"
						element={
							<ProtectedRoute>
								<EditDonor />
							</ProtectedRoute>
						}
					/>
					{/* Donors Section End */}

					{/* Partners Section Start */}
					<Route
						path="/partners"
						element={
							<ProtectedRoute>
								<Partners />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/partners/new"
						element={
							<ProtectedRoute>
								<NewPartner />
							</ProtectedRoute>
						}
					/>
					{/* Partners Section End */}

					<Route
						path="/cities"
						element={
							<ProtectedRoute>
								<Cities />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/regions"
						element={
							<ProtectedRoute>
								<Regions />
							</ProtectedRoute>
						}
					/>
					{/* <Route
						path="/regions/new"
						element={
							<ProtectedRoute>
								<NewRegion />
							</ProtectedRoute>
						}
					/> */}

					{/* Masajid Section Start */}
					<Route
						path="/masajids"
						element={
							<ProtectedRoute>
								<Masajids />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/masajid/new"
						element={
							<ProtectedRoute>
								<NewMasjid />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/masajid/jummah-prayer"
						element={
							<ProtectedRoute>
								<JummahPrayer />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/masajid/zakah-sadaqah"
						element={
							<ProtectedRoute>
								<ZakahSadaqah />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/masajid/zakatul-fitr"
						element={
							<ProtectedRoute>
								<ZakatulFitr />
							</ProtectedRoute>
						}
					/>
					{/* Masajid Section End */}

					<Route
						path="/orphanages"
						element={
							<ProtectedRoute>
								<Orphanages />
							</ProtectedRoute>
						}
					/>

					<Route
						path="/groups"
						element={
							<ProtectedRoute>
								<Groups />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/groups/new"
						element={
							<ProtectedRoute>
								<NewGroup />
							</ProtectedRoute>
						}
					/>

					<Route
						path="/imams"
						element={
							<ProtectedRoute>
								<Imams />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/imams/new"
						element={
							<ProtectedRoute>
								<NewImam />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/imams/detail/:id"
						element={
							<ProtectedRoute>
								<ImamDetail />
							</ProtectedRoute>
						}
					/>

					<Route
						path="/individuals"
						element={
							<ProtectedRoute>
								<Individuals />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/individuals/new"
						element={
							<ProtectedRoute>
								<NewIndividual />
							</ProtectedRoute>
						}
					/>

					<Route
						path="/teams"
						element={
							<ProtectedRoute>
								<Teams />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/teams/new"
						element={
							<ProtectedRoute>
								<NewTeam />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/leaves"
						element={
							<ProtectedRoute>
								<Leaves />
							</ProtectedRoute>
						}
					/>
					<Route
						path="/leaves/new"
						element={
							<ProtectedRoute>
								<NewLeave />
							</ProtectedRoute>
						}
					/>
					</Route>
					{/* Fallback Route */}
					{/* 404 Not Found Route */}
					<Route path="*" element={<NotFound />} />
				</Routes>
			</Router>
		</>
	);
}
