import axios from "axios";
import * as cheerio from "cheerio";

async function testLeetCodeParsing() {
  const username = "prieyan";
  const profileUrl = `https://leetcode.com/u/${username}/`;
  
  console.log(`Testing LeetCode profile parsing for: ${username}`);
  console.log(`URL: ${profileUrl}\n`);

  try {
    const response = await axios.get(profileUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
      },
      timeout: 20000,
    });

    const $ = cheerio.load(response.data);
    
    // Save HTML to file for inspection
    const fs = require("fs");
    fs.writeFileSync("leetcode-page.html", response.data);
    console.log("✅ Saved HTML to leetcode-page.html for inspection\n");

    // Check for __NEXT_DATA__
    let foundNextData = false;
    $("script").each((_: number, element: cheerio.Element) => {
      const scriptContent = $(element).html() || "";
      if (scriptContent.includes("__NEXT_DATA__")) {
        foundNextData = true;
        console.log("✅ Found __NEXT_DATA__ script tag");
        
        // Try to extract it
        const jsonMatch = scriptContent.match(/__NEXT_DATA__\s*=\s*({.+?});/s);
        if (jsonMatch) {
          try {
            const data = JSON.parse(jsonMatch[1]);
            console.log("✅ Successfully parsed __NEXT_DATA__");
            
            // Try to find user profile data
            const userProfile = data?.props?.pageProps?.userProfile || 
                               data?.query?.data?.userProfile ||
                               data?.userProfile;
            
            if (userProfile) {
              console.log("✅ Found userProfile in JSON");
              console.log("UserProfile keys:", Object.keys(userProfile));
              
              if (userProfile.matchedUser) {
                console.log("✅ Found matchedUser");
                console.log("matchedUser keys:", Object.keys(userProfile.matchedUser));
                
                if (userProfile.matchedUser.submitStats) {
                  console.log("✅ Found submitStats");
                  console.log("submitStats:", JSON.stringify(userProfile.matchedUser.submitStats, null, 2));
                }
                
                if (userProfile.matchedUser.contestBadge) {
                  console.log("✅ Found contestBadge");
                  console.log("contestBadge:", JSON.stringify(userProfile.matchedUser.contestBadge, null, 2));
                }
              }
            } else {
              console.log("❌ userProfile not found in expected locations");
              console.log("Top-level keys:", Object.keys(data));
              if (data.props) console.log("props keys:", Object.keys(data.props));
              if (data.props?.pageProps) console.log("pageProps keys:", Object.keys(data.props.pageProps));
            }
          } catch (err) {
            console.log("❌ Failed to parse JSON:", err);
          }
        }
      }
    });

    if (!foundNextData) {
      console.log("❌ __NEXT_DATA__ not found");
    }

    // Check page text for patterns
    const pageText = $("body").text();
    console.log("\n--- Searching page text for patterns ---");
    
    // Look for "Solved" patterns
    const solvedMatches = pageText.match(/(\d+)\s*\/\s*\d+\s*Solved/i);
    if (solvedMatches) {
      console.log(`✅ Found "Solved" pattern: ${solvedMatches[0]}`);
    } else {
      console.log("❌ No 'Solved' pattern found");
    }

    // Look for difficulty patterns
    const easyMatch = pageText.match(/Easy[:\s]*(\d+)\s*\/\s*\d+/i);
    const mediumMatch = pageText.match(/Medium[:\s]*(\d+)\s*\/\s*\d+/i);
    const hardMatch = pageText.match(/Hard[:\s]*(\d+)\s*\/\s*\d+/i);
    
    if (easyMatch) console.log(`✅ Found Easy: ${easyMatch[0]}`);
    if (mediumMatch) console.log(`✅ Found Medium: ${mediumMatch[0]}`);
    if (hardMatch) console.log(`✅ Found Hard: ${hardMatch[0]}`);

    // Look for rating
    const ratingMatch = pageText.match(/Rating[:\s]*([\d,]+)/i);
    if (ratingMatch) {
      console.log(`✅ Found Rating: ${ratingMatch[0]}`);
    }

    // Sample of page text (first 2000 chars)
    console.log("\n--- Sample of page text (first 2000 chars) ---");
    console.log(pageText.substring(0, 2000));

  } catch (error: any) {
    console.error("❌ Error:", error?.message || error);
  }
}

testLeetCodeParsing();
