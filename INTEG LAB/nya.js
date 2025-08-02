@WebServlet("/EmployeeServlet")
public class EmployeeServlet extends HttpServlet {
    private static final List<Employee> employees = new ArrayList<>();
    private static int nextId = 1;
    private final Gson gson = new Gson();

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        response.setContentType("application/json");
        PrintWriter out = response.getWriter();
        
        String action = request.getParameter("action");
        
        if ("list".equals(action)) {
            out.print(gson.toJson(employees));
        } else if ("alerts".equals(action)) {
            List<Alert> alerts = checkProbationAlerts();
            out.print(gson.toJson(alerts));
        }
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        BufferedReader reader = request.getReader();
        Employee employee = gson.fromJson(reader, Employee.class);
        employee.setId(nextId++);
        employees.add(employee);
        
        response.setContentType("application/json");
        PrintWriter out = response.getWriter();
        out.print("{\"success\": true}");
    }

    @Override
    protected void doDelete(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        int id = Integer.parseInt(request.getParameter("id"));
        boolean removed = employees.removeIf(e -> e.getId() == id);
        
        response.setContentType("application/json");
        PrintWriter out = response.getWriter();
        out.print("{\"success\": " + removed + "}");
    }

    private List<Alert> checkProbationAlerts() {
        List<Alert> alerts = new ArrayList<>();
        SimpleDateFormat sdf = new SimpleDateFormat("yyyy-MM-dd");
        Date today = new Date();
        long probationPeriod = 90L * 24 * 60 * 60 * 1000; // 90 days in milliseconds
        
        for (Employee emp : employees) {
            try {
                Date hireDate = sdf.parse(emp.getHireDate());
                long timeSinceHire = today.getTime() - hireDate.getTime();
                
                // Check if employee is in their last 7 days of probation
                if (timeSinceHire > (probationPeriod - (7L * 24 * 60 * 60 * 1000)) {
                    if (timeSinceHire < probationPeriod) {
                        long daysLeft = (probationPeriod - timeSinceHire) / (24 * 60 * 60 * 1000);
                        alerts.add(new Alert(emp.getId(), emp.getName(), 
                                emp.getName() + " has " + daysLeft + " days left in probation"));
                    }
                }
            } catch (ParseException e) {
                e.printStackTrace();
            }
        }
        
        return alerts;
    }
}

class Employee {
    private int id;
    private String name;
    private String department;
    private String position;
    private double salary;
    private String hireDate;
    
    // Getters and setters
    public int getId() { return id; }
    public void setId(int id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }
    public String getPosition() { return position; }
    public void setPosition(String position) { this.position = position; }
    public double getSalary() { return salary; }
    public void setSalary(double salary) { this.salary = salary; }
    public String getHireDate() { return hireDate; }
    public void setHireDate(String hireDate) { this.hireDate = hireDate; }
}

class Alert {
    private int employeeId;
    private String employeeName;
    private String message;
    
    public Alert(int employeeId, String employeeName, String message) {
        this.employeeId = employeeId;
        this.employeeName = employeeName;
        this.message = message;
    }
    
    // Getters
    public int getEmployeeId() { return employeeId; }
    public String getEmployeeName() { return employeeName; }
    public String getMessage() { return message; }
}