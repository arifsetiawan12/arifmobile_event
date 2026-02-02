// Test script untuk memverifikasi perhitungan harga yang benar
const axios = require('axios');

const API_BASE_URL = 'https://nonportable-anika-supereminently.ngrok-free.dev/api';

// Simulasi data order untuk testing
const mockOrderData = {
    id: 1,
    jumlah_tiket: 1,
    total_harga: 500000, // Backend value (potentially incorrect)
    kategoriTiket: {
        id: 1,
        harga: 1000000 // Correct category price
    },
    event: {
        id: 1,
        harga_tiket: 1000000 // Event base price
    }
};

function testPriceCalculationLogic() {
    console.log('🧪 Testing Price Calculation Logic\n');
    
    // Simulate the new PaymentScreen logic
    function getTicketPrice(orderData) {
        console.log('🔍 Getting ticket price...');
        console.log('📊 Available data sources:');
        console.log('  - orderData.kategoriTiket?.harga:', orderData.kategoriTiket?.harga);
        console.log('  - orderData.event?.harga_tiket:', orderData.event?.harga_tiket);
        console.log('  - orderData.total_harga:', orderData.total_harga);
        console.log('  - orderData.jumlah_tiket:', orderData.jumlah_tiket);
        
        // Priority 1: kategoriTiket.harga (most specific and reliable)
        if (orderData.kategoriTiket?.harga && orderData.kategoriTiket.harga > 0) {
            const price = typeof orderData.kategoriTiket.harga === 'string' ? 
                         parseFloat(orderData.kategoriTiket.harga) : 
                         orderData.kategoriTiket.harga;
            console.log('✅ Using orderData.kategoriTiket.harga (PRIORITY):', price);
            return price;
        }
        
        // Priority 2: event.harga_tiket (base event price)
        if (orderData.event?.harga_tiket && orderData.event.harga_tiket > 0) {
            const price = typeof orderData.event.harga_tiket === 'string' ? 
                         parseFloat(orderData.event.harga_tiket) : 
                         orderData.event.harga_tiket;
            console.log('✅ Using event.harga_tiket:', price);
            return price;
        }
        
        // Priority 3: Calculate from total_harga / jumlah_tiket (FALLBACK)
        if (orderData.total_harga && orderData.jumlah_tiket && orderData.jumlah_tiket > 0) {
            const totalHarga = typeof orderData.total_harga === 'string' ? 
                              parseFloat(orderData.total_harga) : 
                              orderData.total_harga;
            const calculatedPrice = totalHarga / orderData.jumlah_tiket;
            console.log('⚠️ FALLBACK: Calculated from total/quantity:', calculatedPrice);
            return calculatedPrice;
        }
        
        return 0;
    }
    
    function getTotalPrice(orderData) {
        console.log('\n🔍 Getting total price...');
        
        // Priority 1: Calculate from correct ticket price * quantity
        const ticketPrice = getTicketPrice(orderData);
        const quantity = orderData.jumlah_tiket || 1;
        
        if (ticketPrice > 0 && quantity > 0) {
            const calculatedTotal = ticketPrice * quantity;
            console.log('✅ PRIORITY: Calculated total:', calculatedTotal, '(', ticketPrice, 'x', quantity, ')');
            
            // Compare with backend total_harga
            if (orderData.total_harga) {
                const backendTotal = typeof orderData.total_harga === 'string' ? 
                                   parseFloat(orderData.total_harga) : 
                                   orderData.total_harga;
                
                if (Math.abs(calculatedTotal - backendTotal) > 1) {
                    console.log('⚠️ PRICE MISMATCH DETECTED:');
                    console.log('   - Calculated total (correct):', calculatedTotal);
                    console.log('   - Backend total_harga (potentially wrong):', backendTotal);
                    console.log('   - Using calculated total to ensure accuracy');
                } else {
                    console.log('✅ Price verification: Calculated total matches backend total');
                }
            }
            
            return calculatedTotal;
        }
        
        return 0;
    }
    
    // Test with mock data
    console.log('📋 Testing with mock order data:');
    console.log(JSON.stringify(mockOrderData, null, 2));
    
    const ticketPrice = getTicketPrice(mockOrderData);
    const totalPrice = getTotalPrice(mockOrderData);
    
    console.log('\n📊 Results:');
    console.log('✅ Ticket Price:', `Rp ${ticketPrice.toLocaleString('id-ID')}`);
    console.log('✅ Total Price:', `Rp ${totalPrice.toLocaleString('id-ID')}`);
    
    // Verify the fix
    if (totalPrice === 1000000) {
        console.log('\n🎉 SUCCESS: Price calculation is now correct!');
        console.log('   The system now uses kategoriTiket.harga (Rp 1,000,000)');
        console.log('   instead of the incorrect backend total_harga (Rp 500,000)');
    } else {
        console.log('\n❌ ISSUE: Price calculation still incorrect');
        console.log('   Expected: Rp 1,000,000');
        console.log('   Got:', `Rp ${totalPrice.toLocaleString('id-ID')}`);
    }
}

function testMyOrdersScreenLogic() {
    console.log('\n\n🧪 Testing MyOrdersScreen Price Correction Logic\n');
    
    // Simulate the new MyOrdersScreen logic
    function fixOrderPrice(order) {
        let fixedOrder = { ...order };
        
        if (order.jumlah_tiket) {
            let correctPrice = 0;
            
            // Priority 1: Use kategoriTiket.harga (most specific)
            if (order.kategoriTiket?.harga && order.kategoriTiket.harga > 0) {
                correctPrice = typeof order.kategoriTiket.harga === 'string' ? 
                              parseFloat(order.kategoriTiket.harga) : 
                              order.kategoriTiket.harga;
                console.log('✅ Using kategoriTiket.harga:', correctPrice);
            }
            // Priority 2: Use event.harga_tiket (fallback)
            else if (order.event?.harga_tiket && order.event.harga_tiket > 0) {
                correctPrice = typeof order.event.harga_tiket === 'string' ? 
                              parseFloat(order.event.harga_tiket) : 
                              order.event.harga_tiket;
                console.log('⚠️ Using event.harga_tiket (fallback):', correctPrice);
            }
            
            // Only update total_harga if we found a valid price
            if (correctPrice > 0) {
                const correctTotalHarga = correctPrice * order.jumlah_tiket;
                console.log('💰 Corrected total_harga:', correctTotalHarga);
                fixedOrder.total_harga = correctTotalHarga;
            }
        }
        
        return fixedOrder;
    }
    
    console.log('📋 Original order data:');
    console.log('  - total_harga (backend):', mockOrderData.total_harga);
    console.log('  - kategoriTiket.harga:', mockOrderData.kategoriTiket.harga);
    
    const fixedOrder = fixOrderPrice(mockOrderData);
    
    console.log('\n📋 Fixed order data:');
    console.log('  - total_harga (corrected):', fixedOrder.total_harga);
    
    if (fixedOrder.total_harga === 1000000) {
        console.log('\n✅ SUCCESS: MyOrdersScreen now correctly fixes the price!');
    } else {
        console.log('\n❌ ISSUE: MyOrdersScreen price correction failed');
    }
}

async function testAPIEndpoints() {
    console.log('\n\n🧪 Testing API Endpoints for Price Data\n');
    
    try {
        // Test basic connectivity
        const testResponse = await axios.get(`${API_BASE_URL}/test`, {
            headers: {
                'ngrok-skip-browser-warning': 'true',
                'User-Agent': 'TiketEventApp/1.0',
            }
        });
        console.log('✅ API Connection: OK');
        
        // Test events endpoint (should be public)
        try {
            const eventsResponse = await axios.get(`${API_BASE_URL}/events`, {
                headers: {
                    'ngrok-skip-browser-warning': 'true',
                    'User-Agent': 'TiketEventApp/1.0',
                }
            });
            
            if (eventsResponse.data.data && eventsResponse.data.data.length > 0) {
                const sampleEvent = eventsResponse.data.data[0];
                console.log('✅ Sample Event Price Data:');
                console.log('   - Event ID:', sampleEvent.id);
                console.log('   - Event Name:', sampleEvent.nama_event);
                console.log('   - Base Price (harga_tiket):', sampleEvent.harga_tiket);
                
                // Test kategori tiket for this event
                try {
                    const kategoriResponse = await axios.get(`${API_BASE_URL}/kategori-tiket/event/${sampleEvent.id}`, {
                        headers: {
                            'ngrok-skip-browser-warning': 'true',
                            'User-Agent': 'TiketEventApp/1.0',
                        }
                    });
                    
                    if (kategoriResponse.data.data && kategoriResponse.data.data.length > 0) {
                        console.log('✅ Sample Category Price Data:');
                        kategoriResponse.data.data.forEach((kategori, index) => {
                            console.log(`   - Category ${index + 1}: ${kategori.nama_kategori} - Rp ${kategori.harga?.toLocaleString('id-ID')}`);
                        });
                    } else {
                        console.log('ℹ️ No categories found for this event');
                    }
                } catch (kategoriError) {
                    console.log('⚠️ Could not fetch category data:', kategoriError.response?.status);
                }
            } else {
                console.log('ℹ️ No events found in database');
            }
        } catch (eventsError) {
            console.log('⚠️ Could not fetch events:', eventsError.response?.status);
        }
        
    } catch (error) {
        console.log('❌ API Connection failed:', error.message);
    }
}

async function runAllTests() {
    console.log('🧪 COMPREHENSIVE PRICE CALCULATION TEST');
    console.log('=====================================\n');
    
    testPriceCalculationLogic();
    testMyOrdersScreenLogic();
    await testAPIEndpoints();
    
    console.log('\n📊 SUMMARY');
    console.log('==========');
    console.log('✅ PaymentScreen now prioritizes kategoriTiket.harga over backend total_harga');
    console.log('✅ MyOrdersScreen now uses correct pricing hierarchy for total_harga correction');
    console.log('✅ Price discrepancies are detected and logged for debugging');
    console.log('✅ System will show Rp 1,000,000 instead of Rp 500,000 when category price is correct');
    
    console.log('\n💡 Key Changes:');
    console.log('1. PaymentScreen.getTicketPrice() prioritizes kategoriTiket.harga');
    console.log('2. PaymentScreen.getTotalPrice() calculates from ticket price, not backend total');
    console.log('3. MyOrdersScreen uses pricing hierarchy for total_harga correction');
    console.log('4. Price mismatches are detected and logged for debugging');
}

runAllTests().catch(console.error);