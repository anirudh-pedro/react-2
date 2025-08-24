import React from 'react'

const Main = () => {
  const [ingredients, setIngredients] = React.useState([]);
  const [recipe, setRecipe] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState('');
  const [showRecipe, setShowRecipe] = React.useState(false);

  const ingredientList = ingredients.map((ingredient, index) => (
    <span
      key={index}
      className="inline-flex items-center gap-2 bg-gray-700 text-white px-4 py-2 rounded-full text-sm font-medium"
    >
      {ingredient}
      <button
        onClick={() => removeIngredient(index)}
        className="ml-1 bg-white/20 hover:bg-white/30 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold transition-colors cursor-pointer"
        aria-label={`Remove ${ingredient}`}
      >
        ×
      </button>
    </span>
  ))

  function handleSubmit(event) {
    event.preventDefault();
    const formdata = new FormData(event.currentTarget);
    const newIngredient = formdata.get("ingredient");
    if (newIngredient && newIngredient.trim()) {
      setIngredients(prevItems => [...prevItems, newIngredient.trim()]);
      event.target.reset();
    }
  }

  function removeIngredient(index) {
    setIngredients(prevItems => prevItems.filter((_, i) => i !== index));
  }

  async function generateRecipe() {
    if (ingredients.length === 0) {
      setError('Please add at least one ingredient!');
      return;
    }

    setLoading(true);
    setError('');
    setRecipe('');
    setShowRecipe(true);

    const models = [
      'nousresearch/nous-capybara-7b:free',
      'huggingfaceh4/zephyr-7b-beta:free',
      'mistralai/mistral-7b-instruct:free',
      'openchat/openchat-7b:free'
    ];

    for (const model of models) {
      try {
        console.log(`Trying model: ${model}`);
        
        const apiKey = import.meta.env.VITE_OPENROUTER_API_KEY;
        console.log('API Key exists:', !!apiKey);
        console.log('API Key length:', apiKey ? apiKey.length : 0);
        
        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${apiKey || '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'}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': window.location.origin,
            'X-Title': 'Recipe Generator'
          },
          body: JSON.stringify({
            model: model,
            messages: [
              {
                role: 'user',
                content: `Create a detailed recipe using these ingredients: ${ingredients.join(', ')}. 
                Please provide:
                1. Recipe name
                2. Preparation time  
                3. Cooking time
                4. Servings
                5. Complete ingredients list (including quantities)
                6. Step-by-step instructions
                7. Any helpful cooking tips
                
                Make it practical and delicious!`
              }
            ],
            temperature: 0.7,
            max_tokens: 1000
          })
        });

        console.log(`Response status for ${model}:`, response.status);

        if (response.ok) {
          const data = await response.json();
          console.log('API Response:', data);
          
          if (data.choices && data.choices[0] && data.choices[0].message) {
            setRecipe(data.choices[0].message.content);
            setLoading(false);
            return; 
          }
        } else {
          const errorText = await response.text();
          console.log(`Model ${model} failed:`, errorText);
          
          if (response.status === 401) {
            try {
              const errorData = JSON.parse(errorText);
              if (errorData.error && errorData.error.message === "User not found.") {
                console.log('API authentication failed, falling back to demo recipe');
                generateDemoRecipe();
                return; 
              }
            } catch (parseError) {
              console.log('API authentication failed, falling back to demo recipe');
              generateDemoRecipe();
              return;
            }
          }
          
          continue; 
        }
      } catch (err) {
        console.error(`Error with model ${model}:`, err);
        continue; 
      }
    }

    console.log('All AI models failed, falling back to demo recipe');
    generateDemoRecipe();
  }

  function generateDemoRecipe() {
    setLoading(true);
    setError('');
    setShowRecipe(true);
    
    setTimeout(() => {
      const demoRecipe = `🍝 **Delicious ${ingredients.join(' & ')} Pasta**

⏱️ **Prep Time:** 15 minutes
🔥 **Cook Time:** 20 minutes  
👥 **Servings:** 4

📝 **Ingredients:**
• 400g pasta (any shape)
• ${ingredients.map(ing => `2-3 ${ing}`).join('\n• ')}
• 3 cloves garlic, minced
• 2 tbsp olive oil
• Salt and pepper to taste
• Fresh herbs (optional)
• Parmesan cheese for serving

👨‍🍳 **Instructions:**

1. **Prep the ingredients** - Wash and chop all your fresh ingredients. Bring a large pot of salted water to boil.

2. **Cook the pasta** - Add pasta to boiling water and cook according to package directions until al dente.

3. **Sauté the base** - In a large pan, heat olive oil over medium heat. Add garlic and cook for 1 minute until fragrant.

4. **Add your ingredients** - Add ${ingredients[0]} and cook for 3-4 minutes. Then add ${ingredients.slice(1).join(', ')} and cook until tender.

5. **Combine** - Drain pasta, reserving 1 cup pasta water. Add pasta to the pan with your sautéed ingredients.

6. **Finish** - Toss everything together, adding pasta water as needed. Season with salt, pepper, and fresh herbs.

7. **Serve** - Plate immediately and top with freshly grated Parmesan cheese.

💡 **Chef's Tips:**
• Don't overcook your vegetables - they should retain some texture
• Save some pasta water - the starch helps bind everything together
• Taste and adjust seasoning before serving
• Fresh herbs added at the end brighten the whole dish

Enjoy your homemade creation! 🎉`;

      setRecipe(demoRecipe);
      setLoading(false);
    }, 2000);
  }

  function clearAll() {
    setIngredients([]);
    setRecipe('');
    setError('');
    setShowRecipe(false);
  }

  return (
    <div className="flex-1 overflow-hidden bg-gray-50">
      <div className="h-full flex flex-col">
        
        <div className="flex-1 overflow-y-auto">
          <div className="container mx-auto p-3 sm:p-4 md:p-6 lg:p-8 max-w-6xl">
            
            <div className="bg-white rounded-xl sm:rounded-2xl shadow-lg border border-gray-200 mb-4 sm:mb-6 md:mb-8">
              <div className="bg-gray-800 text-white px-4 sm:px-6 md:px-8 py-4 sm:py-5 md:py-6 rounded-t-xl sm:rounded-t-2xl">
                <h2 className="text-lg sm:text-xl font-semibold flex items-center gap-2 sm:gap-3">
                  <span className="text-xl sm:text-2xl">🥕</span>
                  Add Your Ingredients
                </h2>
                <p className="text-gray-300 mt-1 text-sm sm:text-base">What's in your kitchen today?</p>
              </div>
              
              <div className="p-4 sm:p-6 md:p-8">
                <form onSubmit={handleSubmit} className="mb-4 sm:mb-6">
                  <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                    <input
                      type="text"
                      name="ingredient"
                      placeholder="Type an ingredient (e.g., tomatoes, chicken, basil...)"
                      className="flex-1 px-4 sm:px-6 py-3 sm:py-4 text-base sm:text-lg border-2 border-gray-300 rounded-lg sm:rounded-xl focus:border-gray-600 focus:ring-4 focus:ring-gray-100 transition-all duration-200 outline-none placeholder-gray-400 bg-gray-50"
                    />
                    <button
                      type="submit"
                      className="bg-gray-700 hover:bg-gray-800 text-white px-6 sm:px-8 py-3 sm:py-4 rounded-lg sm:rounded-xl transition-colors duration-200 font-semibold whitespace-nowrap text-sm sm:text-base cursor-pointer"
                    >
                      Add Ingredient
                    </button>
                  </div>
                </form>

                {ingredients.length > 0 && (
                  <div className="space-y-4 sm:space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-base sm:text-lg font-semibold text-gray-800">
                        Your Ingredients ({ingredients.length})
                      </h3>
                      <button
                        onClick={clearAll}
                        className="text-sm text-gray-500 hover:text-gray-700 px-3 sm:px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
                      >
                        Clear All
                      </button>
                    </div>
                    
                    <div className="flex flex-wrap gap-2 sm:gap-3 p-4 sm:p-6 bg-gray-100 rounded-lg sm:rounded-xl border-2 border-dashed border-gray-300 min-h-[80px] sm:min-h-[100px]">
                      {ingredients.length === 0 ? (
                        <p className="text-gray-500 italic w-full text-center py-3 sm:py-4 text-sm sm:text-base">
                          No ingredients added yet. Add some ingredients above to get started!
                        </p>
                      ) : (
                        ingredientList
                      )}
                    </div>

                    <div className="flex flex-col gap-3 sm:gap-4 pt-3 sm:pt-4">
                      <button
                        onClick={generateRecipe}
                        disabled={loading}
                        className="w-full bg-gray-800 text-white px-6 sm:px-8 py-3 sm:py-4 rounded-lg sm:rounded-xl hover:bg-gray-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 font-semibold flex items-center justify-center gap-2 sm:gap-3 text-sm sm:text-base cursor-pointer"
                      >
                        {loading ? (
                          <>
                            <div className="animate-spin rounded-full h-5 w-5 sm:h-6 sm:w-6 border-2 border-white border-t-transparent"></div>
                            <span className="hidden sm:inline">Generating Recipe...</span>
                            <span className="sm:hidden">Generating...</span>
                          </>
                        ) : (
                          <>
                            <span className="text-lg sm:text-xl">🤖</span>
                            Generate AI Recipe
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {error && (
                  <div className="mt-4 sm:mt-6 bg-red-50 border-l-4 border-red-400 p-3 sm:p-4 rounded-lg">
                    <div className="flex items-center">
                      <span className="text-lg sm:text-xl mr-2 sm:mr-3">⚠️</span>
                      <p className="text-red-700 font-medium text-sm sm:text-base">{error}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white rounded-xl sm:rounded-2xl shadow-lg border border-gray-200">
              <div className="bg-gray-800 text-white px-4 sm:px-6 md:px-8 py-4 sm:py-5 md:py-6 rounded-t-xl sm:rounded-t-2xl">
                <h2 className="text-lg sm:text-xl font-semibold flex items-center gap-2 sm:gap-3">
                  <span className="text-xl sm:text-2xl">📖</span>
                  Your Recipe
                </h2>
                <p className="text-gray-300 mt-1 text-sm sm:text-base">Your culinary masterpiece will appear here</p>
              </div>

              <div className="p-4 sm:p-6 md:p-8">
                {loading && (
                  <div className="flex flex-col items-center justify-center py-12 sm:py-16 text-gray-500">
                    <div className="relative mb-4 sm:mb-6">
                      <div className="animate-spin rounded-full h-12 w-12 sm:h-16 sm:w-16 border-4 border-gray-200"></div>
                      <div className="animate-spin rounded-full h-12 w-12 sm:h-16 sm:w-16 border-4 border-gray-600 border-t-transparent absolute top-0"></div>
                    </div>
                    <p className="text-lg sm:text-xl font-semibold text-gray-700">Creating your recipe...</p>
                    <p className="text-xs sm:text-sm text-gray-500 mt-2 text-center px-4">This magical process takes a moment</p>
                  </div>
                )}

                {recipe && (
                  <div className="bg-gray-50 p-4 sm:p-6 rounded-lg sm:rounded-xl border border-gray-200 max-h-64 sm:max-h-80 md:max-h-96 overflow-y-auto">
                    <div className="prose prose-sm sm:prose-lg max-w-none">
                      <pre className="whitespace-pre-wrap font-sans text-gray-800 leading-relaxed bg-transparent border-none p-0 m-0 text-sm sm:text-base">
                        {recipe}
                      </pre>
                    </div>
                  </div>
                )}

                {!recipe && !loading && (
                  <div className="flex flex-col items-center justify-center py-12 sm:py-16 text-gray-400">
                    <div className="text-6xl sm:text-7xl md:text-8xl mb-4 sm:mb-6 opacity-60">👨‍🍳</div>
                    <h3 className="text-xl sm:text-2xl font-bold text-gray-600 mb-2 sm:mb-3 text-center">Ready to Create?</h3>
                    <p className="text-center text-sm sm:text-base md:text-lg max-w-sm sm:max-w-md text-gray-500 leading-relaxed mb-3 sm:mb-4 px-4">
                      Add some ingredients above and let our AI chef create something amazing for you!
                    </p>
                    <div className="flex gap-2 text-xs sm:text-sm text-gray-400">
                      <span>✨</span>
                      <span>Powered by AI</span>
                      <span>✨</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}

export default Main