const BASE_URL = "http://localhost:3000";

async function runTests() {
  console.log("=== STARTING API VERIFICATION TESTS ===\n");

  // Step 1: Health Check
  try {
    const healthRes = await fetch(`${BASE_URL}/`);
    const healthData = await healthRes.json();
    console.log("✔ Server Health Check: Connected successfully.");
    console.log("  Server message:", healthData.message);
  } catch (error) {
    console.error("❌ Health Check Failed: Make sure the server is running at " + BASE_URL);
    console.error("  Error Details:", error.message);
    process.exit(1);
  }

  console.log("\n------------------------------------------------");

  // Step 2: Test Input Validation (POST /students with invalid data)
  console.log("Testing Input Validation (Sending invalid data)...");
  const invalidStudent = {
    name: "", // empty name
    age: -5,  // negative age (invalid)
    gender: "", // empty gender
    location: "Chicago"
  };

  try {
    const res = await fetch(`${BASE_URL}/students`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(invalidStudent)
    });
    
    const data = await res.json();
    console.log(`Status Code: ${res.status} (Expected: 400)`);
    if (res.status === 400) {
      console.log("✔ Validation test passed! Received 400 Bad Request.");
      console.log("  Error Response:", JSON.stringify(data.errors, null, 2));
    } else {
      console.log("❌ Validation test failed! Expected status 400, got", res.status);
    }
  } catch (error) {
    console.error("❌ Test Request Failed:", error.message);
  }

  console.log("\n------------------------------------------------");

  // Step 3: Create Valid Student 1 (POST /students)
  console.log("Creating Valid Student 1 (John Doe)...");
  const student1 = {
    name: "John Doe",
    age: 21,
    gender: "Male",
    location: "New York"
  };

  let savedStudent1;
  try {
    const res = await fetch(`${BASE_URL}/students`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(student1)
    });

    const data = await res.json();
    console.log(`Status Code: ${res.status} (Expected: 201)`);
    if (res.status === 201) {
      console.log("✔ Student 1 created successfully!");
      console.log("  Saved Record:", data.data);
      savedStudent1 = data.data;
    } else {
      console.log("❌ Student 1 creation failed! Status:", res.status);
      console.log("  Response details:", data);
    }
  } catch (error) {
    console.error("❌ Test Request Failed:", error.message);
  }

  console.log("\n------------------------------------------------");

  // Step 4: Create Valid Student 2 with Real Number Age (POST /students)
  console.log("Creating Valid Student 2 with fractional age (Jane Smith, 22.5)...");
  const student2 = {
    name: "Jane Smith",
    age: 22.5,
    gender: "Female",
    location: "Los Angeles"
  };

  try {
    const res = await fetch(`${BASE_URL}/students`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(student2)
    });

    const data = await res.json();
    console.log(`Status Code: ${res.status} (Expected: 201)`);
    if (res.status === 201) {
      console.log("✔ Student 2 created successfully!");
      console.log("  Saved Record:", data.data);
    } else {
      console.log("❌ Student 2 creation failed! Status:", res.status);
      console.log("  Response details:", data);
    }
  } catch (error) {
    console.error("❌ Test Request Failed:", error.message);
  }

  console.log("\n------------------------------------------------");

  // Step 5: Retrieve All Students (GET /students)
  console.log("Retrieving All Students...");
  try {
    const res = await fetch(`${BASE_URL}/students`);
    const data = await res.json();
    console.log(`Status Code: ${res.status} (Expected: 200)`);
    if (res.status === 200) {
      console.log("✔ Students retrieved successfully!");
      console.log(`  Count of records found: ${data.count}`);
      console.log("  All Records:");
      console.dir(data.data, { depth: null, colors: true });
    } else {
      console.log("❌ Retrieving students failed! Status:", res.status);
    }
  } catch (error) {
    console.error("❌ Test Request Failed:", error.message);
  }

  console.log("\n=== API VERIFICATION TESTS COMPLETED ===");
}

runTests();
