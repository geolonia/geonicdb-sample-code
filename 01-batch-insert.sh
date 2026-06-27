#!/usr/bin/env bash
# GeonicDB NGSI-LD batch insert — 駐車場サンプルエンティティ (東京駅周辺)
# Target: http://localhost:3000 (AUTH_ENABLED=false で動作確認済)

set -euo pipefail

GEONICDB_URL="${GEONICDB_URL:-http://localhost:3000}"
TENANT="${GEONICDB_TENANT:-default}"

BATCH_PAYLOAD='[
  {
    "id": "urn:ngsi-ld:OffStreetParking:Marunouchi001",
    "type": "OffStreetParking",
    "@context": [
      "https://uri.etsi.org/ngsi-ld/v1/ngsi-ld-core-context.jsonld"
    ],
    "name": {
      "type": "Property",
      "value": "丸の内センタービル駐車場"
    },
    "location": {
      "type": "GeoProperty",
      "value": {
        "type": "Point",
        "coordinates": [139.7640, 35.6820]
      }
    },
    "totalSpotNumber": {
      "type": "Property",
      "value": 200
    },
    "availableSpotNumber": {
      "type": "Property",
      "value": 42
    },
    "category": {
      "type": "Property",
      "value": "underground"
    }
  },
  {
    "id": "urn:ngsi-ld:OffStreetParking:Yaesu001",
    "type": "OffStreetParking",
    "@context": [
      "https://uri.etsi.org/ngsi-ld/v1/ngsi-ld-core-context.jsonld"
    ],
    "name": {
      "type": "Property",
      "value": "八重洲地下駐車場"
    },
    "location": {
      "type": "GeoProperty",
      "value": {
        "type": "Point",
        "coordinates": [139.7710, 35.6800]
      }
    },
    "totalSpotNumber": {
      "type": "Property",
      "value": 300
    },
    "availableSpotNumber": {
      "type": "Property",
      "value": 85
    },
    "category": {
      "type": "Property",
      "value": "underground"
    }
  },
  {
    "id": "urn:ngsi-ld:OffStreetParking:GranTokyo001",
    "type": "OffStreetParking",
    "@context": [
      "https://uri.etsi.org/ngsi-ld/v1/ngsi-ld-core-context.jsonld"
    ],
    "name": {
      "type": "Property",
      "value": "グラントウキョウノースタワー駐車場"
    },
    "location": {
      "type": "GeoProperty",
      "value": {
        "type": "Point",
        "coordinates": [139.7655, 35.6840]
      }
    },
    "totalSpotNumber": {
      "type": "Property",
      "value": 150
    },
    "availableSpotNumber": {
      "type": "Property",
      "value": 20
    },
    "category": {
      "type": "Property",
      "value": "building"
    }
  },
  {
    "id": "urn:ngsi-ld:OffStreetParking:Nihonbashi001",
    "type": "OffStreetParking",
    "@context": [
      "https://uri.etsi.org/ngsi-ld/v1/ngsi-ld-core-context.jsonld"
    ],
    "name": {
      "type": "Property",
      "value": "日本橋駐車場"
    },
    "location": {
      "type": "GeoProperty",
      "value": {
        "type": "Point",
        "coordinates": [139.7740, 35.6830]
      }
    },
    "totalSpotNumber": {
      "type": "Property",
      "value": 120
    },
    "availableSpotNumber": {
      "type": "Property",
      "value": 60
    },
    "category": {
      "type": "Property",
      "value": "building"
    }
  },
  {
    "id": "urn:ngsi-ld:OffStreetParking:Ginza001",
    "type": "OffStreetParking",
    "@context": [
      "https://uri.etsi.org/ngsi-ld/v1/ngsi-ld-core-context.jsonld"
    ],
    "name": {
      "type": "Property",
      "value": "銀座コアパーキング"
    },
    "location": {
      "type": "GeoProperty",
      "value": {
        "type": "Point",
        "coordinates": [139.7680, 35.6720]
      }
    },
    "totalSpotNumber": {
      "type": "Property",
      "value": 80
    },
    "availableSpotNumber": {
      "type": "Property",
      "value": 15
    },
    "category": {
      "type": "Property",
      "value": "building"
    }
  }
]'

echo "=== GeonicDB NGSI-LD batch insert ==="
echo "Endpoint: $GEONICDB_URL"
echo "Entities: 5 (OffStreetParking)"
echo ""

RESPONSE=$(curl -s -w "\nHTTP_STATUS:%{http_code}" \
  -X POST "${GEONICDB_URL}/ngsi-ld/v1/entityOperations/create" \
  -H "Content-Type: application/ld+json" \
  -H "Fiware-Service: ${TENANT}" \
  -d "$BATCH_PAYLOAD")

HTTP_STATUS=$(echo "$RESPONSE" | grep "HTTP_STATUS:" | cut -d: -f2)
BODY=$(echo "$RESPONSE" | grep -v "HTTP_STATUS:")

echo "HTTP Status: $HTTP_STATUS"
echo "Response: $BODY"

if [[ "$HTTP_STATUS" == "201" ]]; then
  echo ""
  echo "✅ Batch insert SUCCESS"
elif [[ "$HTTP_STATUS" == "207" ]]; then
  echo ""
  echo "⚠️  Partial success (207 Multi-Status)"
else
  echo ""
  echo "❌ Batch insert FAILED (HTTP $HTTP_STATUS)"
fi
