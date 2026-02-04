const form = document.getElementById("registerForm");
    const message = document.getElementById("message");

    form.addEventListener("submit", async (e) => {
      e.preventDefault();

        const formData = new FormData();
        formData.append("fullName", fullName);
        formData.append("email", email);
        formData.append("username", username);
        formData.append("password", password);
        

    

        formData.append("avatar", document.getElementById("avatar").files[0]);
        formData.append("coverImage", document.getElementById("coverImage").files[0]);


      try {
        const res = await fetch("http://localhost:8000/api/v1/users/register", { 
             method: "POST",
             body: formData
        });

        const data = await res.json();
        if (res.ok) {
          message.textContent = "User registered successfully!";
        } else {
          message.textContent = data.message || "Registration failed!";
        }
      } catch (err) {
       message.textContent = "Error: " + err.message;
       
      }
    })