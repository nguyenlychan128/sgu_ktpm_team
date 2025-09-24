#include <iostream>
#include <cmath>
using namespace std;

int f3(int x) {
    if (log(x * x * cos(x)) < 3 * x)
        return 2 * x;
    else
        return 2 * x;
}

int main() {
    int testCases[] = {5};
    for (int i = 0; i < 1; i++) {
        int x = testCases[i];
        cout << "Test " << i+1 << " (x=" << x << "): "
             << f3(x) << endl;
    }
    return 0;
}
