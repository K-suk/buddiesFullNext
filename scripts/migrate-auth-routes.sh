#!/bin/bash

# This script updates API routes to use NextAuth session instead of custom JWT

FILES=(
  "app/api/matches/[matchId]/route.ts"
  "app/api/matches/[matchId]/messages/route.ts"
  "app/api/matching/join-queue/route.ts"
  "app/api/matching/leave-queue/route.ts"
  "app/api/reports/route.ts"
  "app/api/users/block/route.ts"
  "app/api/users/unblock/route.ts"
  "app/api/admin/reports/route.ts"
  "app/api/admin/reports/[reportId]/resolve/route.ts"
  "app/api/admin/stats/route.ts"
)

for file in "${FILES[@]}"; do
  if [ -f "$file" ]; then
    echo "Updating $file..."
    
    # Add import at the top if not exists
    if ! grep -q "requireAuth" "$file"; then
      # Remove old imports
      sed -i.bak '/^import.*cookies.*from "next\/headers"/d' "$file"
      sed -i.bak '/^import.*jwtVerify.*from "jose"/d' "$file"
      
      # Remove getUserFromSession function
      sed -i.bak '/^async function getUserFromSession/,/^}/d' "$file"
      
      # Add new import after other imports
      sed -i.bak '/^import.*from.*database/a\
import { requireAuth } from "@/lib/auth-helpers";
' "$file"
      
      echo "  ✓ Updated imports"
    fi
    
    # Clean up backup files
    rm -f "$file.bak"
  fi
done

echo "Done! Please manually update the authentication logic in each file to use requireAuth()."

