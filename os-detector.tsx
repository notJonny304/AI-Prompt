exprt const htmlContent = `
      <!DOCTYPE html>
      <html lang="en">
    <head>
    <meta charset="UTF-8">
    <title>OS Detection Example</title>
  </head>
  <body>

    <h1>Your Operating System</h1>
    <p id="os-display">Detecting...</p>

    <script>
        function detectOS() {
            // Get the user agent string from the browser
            const userAgent = window.navigator.userAgent;
            let os = "Unknown OS";

            // Check for matching keywords in the user agent string
            if (userAgent.indexOf("Win") !== -1) os = "Windows";
            if (userAgent.indexOf("Mac") !== -1) os = "macOS";
            if (userAgent.indexOf("X11") !== -1) os = "UNIX";
            if (userAgent.indexOf("Linux") !== -1) os = "Linux";
            if (/Android/.test(userAgent)) os = "Android";
            if (/iPhone|iPad|iPod/.test(userAgent)) os = "iOS";
            if (/CrOS/.test(userAgent))os = "Chrome OS";

            // Display the result in the HTML element
            document.getElementById("os-display").innerText = os;
        }

        // Run the function when the page loads
        window.onload = detectOS;
    </script>

</body>
</html>

`;
